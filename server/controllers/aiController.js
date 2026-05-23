import sql from "../configs/db.js";
import axios from "axios";
import { v2 as cloudinary } from "cloudinary";
import FormData from "form-data";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const MAX_PROMPT_LENGTH = 5000;
const MAX_OBJECT_LENGTH = 200;

const sanitizePrompt = (input) => {
  if (!input || typeof input !== 'string') return '';
  return input
    .trim()
    .slice(0, MAX_PROMPT_LENGTH)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
};

const getClientId = (req) => {
  // Priority: body.userId > query.userId > header > IP > anonymous
  const userId = req.body?.userId || req.query?.userId || req.headers["x-user-id"] || req.ip || "anonymous";
  return String(userId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
};

const isApiConfigured = (service) => {
  switch (service) {
    case 'gemini':
      return !!process.env.GEMINI_API_KEY;
    case 'clipdrop':
      return !!process.env.CLIPDROP_API_KEY;
    case 'cloudinary':
      return !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
    default:
      return false;
  }
};

if (!isApiConfigured('gemini')) {
  console.error("❌ GEMINI_API_KEY missing in environment");
}

// ============= RATE LIMITING & QUEUE SYSTEM =============
const requestQueue = [];
let isProcessingQueue = false;
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 2000;
const MAX_RETRIES = 3;
const RETRY_DELAYS = [2000, 5000, 10000];

const responseCache = new Map();
const CACHE_TTL = 5 * 60 * 1000;
const MAX_CACHE_SIZE = 100;

const getCacheKey = (prompt, maxTokens) => {
  const shortPrompt = prompt.slice(0, 200);
  return `${shortPrompt}_${maxTokens}`;
};

const getFromCache = (key) => {
  const cached = responseCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log("📦 Cache hit for request");
    return cached.data;
  }
  if (cached) {
    responseCache.delete(key);
  }
  return null;
};

const setCache = (key, data) => {
  if (responseCache.size >= MAX_CACHE_SIZE) {
    const firstKey = responseCache.keys().next().value;
    responseCache.delete(firstKey);
  }
  responseCache.set(key, { data, timestamp: Date.now() });
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const waitForRateLimit = async () => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    const waitTime = MIN_REQUEST_INTERVAL - timeSinceLastRequest;
    console.log(`⏳ Rate limit: waiting ${waitTime}ms before next request`);
    await sleep(waitTime);
  }
  lastRequestTime = Date.now();
};

const makeGeminiRequest = async ({ prompt, maxTokens, temperature, timeout }) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
    },
  };

  const { data } = await axios.post(url, body, { timeout });
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    const finishReason = data?.candidates?.[0]?.finishReason;
    if (finishReason === 'SAFETY') {
      throw new Error("Content was blocked by safety filters. Please try a different topic.");
    }
    throw new Error("AI returned an empty response. Please try again.");
  }

  return text;
};

const callGemini = async ({
  prompt,
  maxTokens = 4000,
  temperature = 0.7,
  timeout = 60000,
  useCache = true,
}) => {
  if (!isApiConfigured('gemini')) {
    throw new Error("AI service is not configured. Please contact support.");
  }

  const cacheKey = getCacheKey(prompt, maxTokens);
  if (useCache) {
    const cached = getFromCache(cacheKey);
    if (cached) return cached;
  }

  let lastError = null;
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      await waitForRateLimit();
      
      console.log(`🤖 Gemini request attempt ${attempt + 1}/${MAX_RETRIES + 1}`);
      const result = await makeGeminiRequest({ prompt, maxTokens, temperature, timeout });
      
      if (useCache) {
        setCache(cacheKey, result);
      }
      
      return result;
  } catch (err) {
      lastError = err;
    const status = err.response?.status;
      const errorData = err.response?.data;

      console.error(`❌ Gemini API Error (attempt ${attempt + 1}):`, {
        status,
        message: err.message,
        code: err.code,
      });

      if (err.message.includes('safety filters') || err.message.includes('empty response')) {
        throw err;
      }

      if (status === 429 || status === 503 || status === 500) {
        if (attempt < MAX_RETRIES) {
          const delay = RETRY_DELAYS[attempt] || 10000;
          console.log(`🔄 Rate limited or server error. Retrying in ${delay}ms...`);
          await sleep(delay);
          continue;
        }
      }

      if (status === 400) {
        const apiMessage = errorData?.error?.message || '';
        if (apiMessage.includes('API key')) {
          throw new Error("AI service configuration error. Please contact support.");
        }
        throw new Error("Invalid request to AI service. Please try a different prompt.");
      }

      if (status === 403) {
        throw new Error("AI service access denied. Please contact support.");
      }

      if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
        if (attempt < MAX_RETRIES) {
          console.log(`🔄 Timeout. Retrying...`);
          await sleep(RETRY_DELAYS[attempt] || 5000);
          continue;
        }
        throw new Error("AI request timed out. Please try again with a simpler prompt.");
    }

      if (err.code === "ECONNREFUSED" || err.code === "ENOTFOUND") {
        throw new Error("Unable to connect to AI service. Please check your internet connection.");
      }

      if (attempt >= MAX_RETRIES) {
        break;
      }
      
      await sleep(RETRY_DELAYS[attempt] || 2000);
    }
  }

  const errorMessage = lastError?.response?.data?.error?.message || 
    lastError?.message || 
    "AI service is temporarily unavailable. Please try again in a few moments.";
  
  const finalError = new Error(errorMessage);
  
  if (lastError?.response?.status === 429 || errorMessage.includes('quota') || errorMessage.includes('rate')) {
    finalError.isRateLimited = true;
  }
  if (lastError?.response?.status === 408 || errorMessage.includes('timeout')) {
    finalError.isTimeout = true;
  }
  
  throw finalError;
};

const countWords = (text) => {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

const getArticleLengthConfig = (length) => {
  const wordCount = parseInt(length) || 1000;
  
  if (wordCount <= 500) {
    return {
      minWords: 450, maxWords: 550, targetWords: 500, label: 'short',
      sections: [
        { name: 'introduction', minWords: 80, maxWords: 100 },
        { name: 'body1', minWords: 120, maxWords: 150 },
        { name: 'body2', minWords: 120, maxWords: 150 },
        { name: 'conclusion', minWords: 80, maxWords: 100 },
      ]
    };
  } else if (wordCount <= 1000) {
    return {
      minWords: 900, maxWords: 1100, targetWords: 1000, label: 'medium',
      sections: [
        { name: 'introduction', minWords: 100, maxWords: 130 },
        { name: 'body1', minWords: 180, maxWords: 220 },
        { name: 'body2', minWords: 180, maxWords: 220 },
        { name: 'body3', minWords: 180, maxWords: 220 },
        { name: 'conclusion', minWords: 100, maxWords: 130 },
      ]
    };
  } else {
    return {
      minWords: 1800, maxWords: 2200, targetWords: 2000, label: 'long',
      sections: [
        { name: 'introduction', minWords: 150, maxWords: 200 },
        { name: 'body1', minWords: 300, maxWords: 350 },
        { name: 'body2', minWords: 300, maxWords: 350 },
        { name: 'body3', minWords: 300, maxWords: 350 },
        { name: 'body4', minWords: 300, maxWords: 350 },
        { name: 'conclusion', minWords: 150, maxWords: 200 },
      ]
    };
  }
};

const endsWithCompleteSentence = (text) => {
  if (!text) return false;
  const trimmed = text.trim();
  return /[.!?][\s]*$/.test(trimmed) || /[.!?]["'\s]*$/.test(trimmed);
};

const hasConclusion = (text) => {
  if (!text) return false;
  const lower = text.toLowerCase();
  return lower.includes('## conclusion') || 
         lower.includes('## final thoughts') || 
         lower.includes('## summary') ||
         lower.includes('## wrapping up') ||
         lower.includes('## in conclusion');
};

const generateOutline = async (topic, config) => {
  const sectionCount = config.sections.filter(s => s.name.startsWith('body')).length;
  
  const prompt = `You are an expert content strategist. Create a detailed article outline for the topic: "${topic}"

Generate exactly ${sectionCount} main body section titles that would create a comprehensive article.

REQUIREMENTS:
- Each section title should be specific and descriptive
- Sections should flow logically from one to the next
- Cover different aspects of the topic
- Make titles SEO-friendly

Return ONLY a JSON array of section titles, nothing else. Example format:
["Understanding the Basics of ${topic}", "Key Benefits and Advantages", "Common Challenges and Solutions", "Best Practices for Success"]

Generate the ${sectionCount} section titles now:`;

  try {
    const response = await callGemini({ prompt, maxTokens: 500, timeout: 30000, temperature: 0.8 });
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const sections = JSON.parse(jsonMatch[0]);
      if (Array.isArray(sections) && sections.length >= sectionCount) {
        return sections.slice(0, sectionCount);
  }
    }
  } catch (err) {
    console.log('⚠️ Outline generation failed, using defaults:', err.message);
  }

  const defaultSections = [
    `Understanding ${topic}`,
    `Key Aspects of ${topic}`,
    `Benefits and Importance`,
    `Challenges and Solutions`,
    `Best Practices and Tips`,
    `Future Perspectives`,
  ];
  return defaultSections.slice(0, sectionCount);
};

const generateSection = async (topic, sectionType, sectionTitle, wordRange, previousContent = '') => {
  let prompt;

  if (sectionType === 'introduction') {
    prompt = `You are an expert content writer. Write ONLY the introduction for an article about: "${topic}"

REQUIREMENTS:
- Write exactly ${wordRange.min}-${wordRange.max} words
- Start with a compelling hook that grabs attention
- Briefly introduce what the article will cover
- Set the context and importance of the topic
- End with a smooth transition to the main content
- Do NOT include any heading - just the introduction paragraphs
- Do NOT include any other sections

Write the introduction now (${wordRange.min}-${wordRange.max} words):`;
  } else if (sectionType === 'conclusion') {
    prompt = `You are an expert content writer. Write ONLY the conclusion section for an article about: "${topic}"

ARTICLE CONTEXT (what was covered):
${previousContent.substring(0, 2000)}...

REQUIREMENTS:
- Write exactly ${wordRange.min}-${wordRange.max} words
- Start with "## Conclusion" as the heading
- Summarize the key points covered in the article
- Reinforce the main message or takeaway
- End with a call-to-action or forward-looking statement
- Make it feel like a proper ending to the article
- Do NOT repeat content verbatim from earlier sections

Write the conclusion now (${wordRange.min}-${wordRange.max} words):`;
  } else {
    prompt = `You are an expert content writer. Write ONLY one detailed section for an article about: "${topic}"

SECTION TO WRITE: "${sectionTitle}"

REQUIREMENTS:
- Write exactly ${wordRange.min}-${wordRange.max} words for this section
- Start with "## ${sectionTitle}" as the main heading
- Include 2-3 subsections with ### subheadings
- Provide specific examples, facts, or statistics
- Explain each point thoroughly with 2-3 sentences minimum
- Use bullet points or numbered lists where appropriate
- Ensure every paragraph adds value - no filler content
- End this section with a complete sentence
- Do NOT include introduction or conclusion
- Do NOT write any other sections

Write this section now (${wordRange.min}-${wordRange.max} words):`;
  }

  const response = await callGemini({
    prompt,
    maxTokens: Math.ceil(wordRange.max * 2),
    timeout: 60000,
    temperature: 0.7,
  });

  return response.trim();
};

const fixIncompleteSentence = async (content, topic) => {
  if (endsWithCompleteSentence(content)) {
    return content;
  }

  console.log('🔧 Fixing incomplete sentence...');

  const sentences = content.match(/[^.!?]*[.!?]/g) || [];
  if (sentences.length > 0) {
    const lastCompleteSentence = sentences[sentences.length - 1];
    const lastIndex = content.lastIndexOf(lastCompleteSentence);
    if (lastIndex !== -1) {
      const incompletePart = content.substring(lastIndex + lastCompleteSentence.length).trim();
      
      if (incompletePart && incompletePart.length > 5) {
        const prompt = `Complete this sentence naturally and end it properly. The sentence is from an article about "${topic}":

"${incompletePart}"

Write ONLY the completion to make it a proper, complete sentence. Do not repeat the beginning.`;

        try {
          const completion = await callGemini({ prompt, maxTokens: 100, timeout: 15000, temperature: 0.5 });
          return content.substring(0, lastIndex + lastCompleteSentence.length) + ' ' + incompletePart + ' ' + completion.trim();
        } catch {
          return content.substring(0, lastIndex + lastCompleteSentence.length);
        }
      } else {
        return content.substring(0, lastIndex + lastCompleteSentence.length);
      }
    }
  }

  return content;
};

const generateAdditionalContent = async (topic, neededWords) => {
  const prompt = `You are an expert content writer. Write an additional section for an article about "${topic}".

REQUIREMENTS:
- Write exactly ${neededWords}-${neededWords + 100} words
- Start with a ## heading for the new section
- Include 2-3 paragraphs with detailed explanations
- Provide specific examples or insights
- End with complete sentences

Write the additional section now:`;

  return await callGemini({
    prompt,
    maxTokens: Math.ceil(neededWords * 2),
    timeout: 60000,
    temperature: 0.7,
  });
};

export const generateArticle = async (req, res) => {
  try {
    const userId = getClientId(req);
    const rawPrompt = req.body?.prompt;
    const length = req.body?.length;

    const prompt = sanitizePrompt(rawPrompt);

    if (!prompt || prompt.length < 3) {
      return res.status(400).json({ success: false, message: "Please provide a valid topic (at least 3 characters)" });
    }

    const config = getArticleLengthConfig(length);
    console.log(`📝 Generating article for user ${userId}: ${config.label} (${config.targetWords} words)`);

    const sectionCount = config.label === 'short' ? 2 : config.label === 'medium' ? 3 : 4;
    
    const buildPrompt = (targetWords, minWords) => `Write a detailed, comprehensive article about: "${prompt}"

CRITICAL: You MUST write at least ${minWords} words. Target exactly ${targetWords} words.

ARTICLE STRUCTURE:
1. INTRODUCTION (2-3 paragraphs): Hook the reader, introduce the topic, explain what will be covered
2. MAIN BODY (${sectionCount} sections with ## headings):
   - Each section needs 3-4 detailed paragraphs
   - Include specific examples, facts, and explanations
   - Use ### subheadings within sections
3. CONCLUSION (## Conclusion): Summarize key points, provide final thoughts

FORMATTING:
- Use ## for main headings
- Use ### for subheadings
- Use **bold** for important terms
- Use bullet points where appropriate
- Write complete, detailed paragraphs (not short 1-2 sentence paragraphs)

IMPORTANT: The article MUST be ${minWords}-${config.maxWords} words. Do NOT stop early. Write detailed, informative content for each section.

Begin writing the full article now:`;

    let fullArticle = '';
    let wordCount = 0;
    let attempts = 0;
    const maxAttempts = 2;
    
    const tokenLimit = Math.max(4000, config.targetWords * 2);

    while (wordCount < config.minWords * 0.7 && attempts < maxAttempts) {
      attempts++;
      console.log(`🔄 Generation attempt ${attempts}/${maxAttempts}...`);
      
      fullArticle = await callGemini({
        prompt: buildPrompt(config.targetWords, config.minWords),
        maxTokens: tokenLimit,
        timeout: 120000,
        temperature: 0.7,
        useCache: false,
      });

      wordCount = countWords(fullArticle);
      console.log(`📊 Attempt ${attempts}: ${wordCount} words (need ${config.minWords})`);
      
      if (wordCount < config.minWords * 0.5 && attempts < maxAttempts) {
        console.log('⚠️ Article too short, retrying with stronger prompt...');
      }
    }

    if (wordCount < 100) {
      throw new Error('Failed to generate a complete article. Please try again.');
    }

    console.log(`✅ Article generated: ${wordCount} words (target: ${config.targetWords})`);

    try {
      await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${prompt}, ${fullArticle}, 'article')`;
    } catch (dbErr) {
      console.error("⚠️ Failed to save article to database:", dbErr.message);
    }

    res.json({ success: true, content: fullArticle, wordCount });
  } catch (err) {
    console.error('❌ Article generation error:', err.message);
    const statusCode = err.isRateLimited ? 429 : err.isTimeout ? 408 : 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};

const INCOMPLETE_ENDINGS = [
  ':', ',', '-', '–', '—', ';', '...',
  ' the', ' a', ' an',
  ' to', ' for', ' and', ' or', ' with', ' of', ' in', ' on', ' at', ' by', ' from',
  ' but', ' yet', ' so', ' nor',
  ' is', ' are', ' was', ' were', ' be', ' been', ' being',
  ' that', ' which', ' who', ' whom', ' whose',
  ' can', ' could', ' will', ' would', ' should', ' may', ' might', ' must',
  ' has', ' have', ' had',
  ' do', ' does', ' did',
  ' your', ' our', ' their', ' its', ' my',
  ' this', ' these', ' those',
  ' how', ' why', ' what', ' when', ' where',
  ' un', ' re', ' pre', ' pro', ' anti',
];

const endsWithCompleteWord = (title) => {
  if (!title) return false;
  const trimmed = title.trim();
  const lastChar = trimmed.slice(-1);
  const validEndings = /[a-zA-Z0-9!?)"'»\]]/;
  if (!validEndings.test(lastChar)) return false;
  const words = trimmed.split(/\s+/);
  const lastWord = words[words.length - 1];
  const cleanLastWord = lastWord.replace(/[!?.,;:)"'\]»]+$/, '');
  return cleanLastWord.length >= 2;
};

const isTitleComplete = (title) => {
  if (!title) return false;
  const trimmed = title.trim();
  if (trimmed.length < 20) return false;
  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount < 4) return false;
  const lowerTitle = trimmed.toLowerCase();
  for (const ending of INCOMPLETE_ENDINGS) {
    if (lowerTitle.endsWith(ending)) return false;
  }
  if (!endsWithCompleteWord(trimmed)) return false;
  const lastWord = trimmed.split(/\s+/).pop() || '';
  const cleanLastWord = lastWord.replace(/[!?.,;:)"'\]»]+$/, '');
  if (cleanLastWord.length <= 2 && cleanLastWord === cleanLastWord.toLowerCase()) {
    const validShortWords = ['it', 'is', 'us', 'up', 'go', 'do', 'be', 'me', 'we', 'no', 'so', 'AI', 'UK', 'US'];
    if (!validShortWords.includes(cleanLastWord) && !validShortWords.includes(cleanLastWord.toUpperCase())) {
      return false;
    }
  }
  return true;
};

const generateSingleTitle = async (topic, existingTitles = []) => {
  const existingList = existingTitles.length > 0 
    ? `\n\nDo NOT repeat these existing titles:\n${existingTitles.map((t) => `- ${t}`).join('\n')}`
    : '';

  const prompt = `Write ONE complete, attention-grabbing blog title about: "${topic}"

RULES:
- Must be 8-14 words long
- Must be a COMPLETE title (no cut-offs, no incomplete phrases)
- Must end with a complete word
- Make it SEO-friendly and click-worthy
- Use power words like: Ultimate, Essential, Complete, Proven, Secret, Amazing${existingList}

Write ONLY the title, nothing else:`;

  const response = await callGemini({ prompt, maxTokens: 100, timeout: 20000, temperature: 0.9 });

  return response.trim()
    .replace(/^["']|["']$/g, '')
    .replace(/^\d+[\.\)]\s*/, '')
    .replace(/^Title:\s*/i, '')
    .split('\n')[0]
    .trim();
};

const fixIncompleteTitle = async (incompleteTitle, topic) => {
  const prompt = `This blog title is incomplete: "${incompleteTitle}"

Rewrite it as a COMPLETE blog title about "${topic}".
The title must:
- Be fully complete (no cut-offs)
- End with a complete word
- Be 8-14 words long
- Be attention-grabbing

Write ONLY the complete title:`;

  try {
    const response = await callGemini({ prompt, maxTokens: 100, timeout: 20000, temperature: 0.7 });
    return response.trim()
      .replace(/^["']|["']$/g, '')
      .replace(/^\d+[\.\)]\s*/, '')
      .replace(/^Title:\s*/i, '')
      .split('\n')[0]
      .trim();
  } catch {
    return null;
  }
};

export const generateBlogTitle = async (req, res) => {
  try {
    const userId = getClientId(req);
    const rawPrompt = req.body?.prompt;
    const prompt = sanitizePrompt(rawPrompt);

    if (!prompt || prompt.length < 2) {
      return res.status(400).json({ success: false, message: "Please provide a valid topic (at least 2 characters)" });
    }

    console.log(`📝 Generating blog titles for user ${userId}: "${prompt}" - SINGLE API CALL`);

    const titlePrompt = `Generate 8 unique, engaging blog titles for: "${prompt}"

REQUIREMENTS:
- Each title must be COMPLETE (no cut-offs)
- Each title should be 8-12 words
- Mix of formats: How-to, Lists (5, 7, 10), Questions, Power words
- SEO-friendly and attention-grabbing
- Never end with prepositions or conjunctions

FORMAT: Return as a numbered list only, no explanations.

1. [Title]
2. [Title]
...

Generate 8 complete blog titles now:`;

    const response = await callGemini({ 
      prompt: titlePrompt, 
      maxTokens: 500, 
      timeout: 45000, 
      temperature: 0.8 
    });

    const lines = response.split('\n');
    const titles = [];
    
    for (const line of lines) {
      const trimmed = line.trim();
      const match = trimmed.match(/^\d+[\.\)]\s*(.+)/);
      if (match) {
        let title = match[1].trim()
          .replace(/\*+/g, '')
          .replace(/^["']|["']$/g, '')
          .trim();
        if (title.length > 15 && title.length < 150) {
          titles.push(title);
        }
      }
    }

    if (titles.length === 0) {
      throw new Error('Failed to generate titles. Please try again.');
    }

    const finalContent = titles.slice(0, 8).map((title, i) => `${i + 1}. ${title}`).join('\n');

    console.log(`✅ Generated ${titles.length} blog titles`);

    try {
      await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${prompt}, ${finalContent}, 'blog-title')`;
    } catch (dbErr) {
      console.error("⚠️ Failed to save titles to database:", dbErr.message);
    }

    res.json({ success: true, content: finalContent, count: Math.min(titles.length, 8) });
  } catch (err) {
    console.error('❌ Blog title generation error:', err.message);
    const statusCode = err.isRateLimited ? 429 : err.isTimeout ? 408 : 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};

const uploadBufferToCloudinary = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    if (!isApiConfigured('cloudinary')) {
      return reject(new Error("Image service is not configured. Please contact support."));
    }
    
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "image", ...options },
      (err, result) => {
        if (err) {
          console.error("❌ Cloudinary upload error:", err.message);
          reject(new Error("Failed to process image. Please try again."));
        } else {
          resolve(result);
        }
      }
    );
    stream.end(buffer);
  });

// Map style IDs to detailed style prompts for better image generation
const STYLE_PROMPTS = {
  'realistic': 'ultra realistic, photorealistic, high detail, 8k, professional photography, natural lighting',
  'anime': 'anime style, Japanese animation, vibrant colors, anime art, cel shaded, manga inspired',
  'cartoon': 'cartoon style, colorful, exaggerated features, fun, playful, animated look, bold outlines',
  '3d-render': '3D rendered, CGI, Blender style, octane render, highly detailed 3D, volumetric lighting',
  'ghibli': 'Studio Ghibli style, Hayao Miyazaki inspired, soft watercolors, whimsical, dreamy atmosphere, hand-painted look',
  'digital-art': 'digital art, digital painting, artstation style, concept art, detailed illustration, vibrant digital colors',
  'oil-painting': 'oil painting style, classical art, brush strokes visible, canvas texture, fine art, museum quality',
  'sketch': 'pencil sketch, hand-drawn, graphite, line art, artistic sketch, detailed drawing, black and white',
  'cinematic': 'cinematic, movie scene, dramatic lighting, film grain, anamorphic, Hollywood style, epic composition',
  'minimal': 'minimalist design, clean, simple, geometric, flat design, modern aesthetic, negative space'
};

export const generateImage = async (req, res) => {
  try {
    if (!isApiConfigured('clipdrop')) {
      return res.status(503).json({ success: false, message: "Image generation service is not configured" });
    }

    const userId = getClientId(req);
    const rawPrompt = req.body?.prompt;
    const style = req.body?.style || 'realistic';
    const publish = req.body?.publish === true || req.body?.publish === 'true';
    const basePrompt = sanitizePrompt(rawPrompt);

    if (!basePrompt || basePrompt.length < 3) {
      return res.status(400).json({ success: false, message: "Please provide a valid image description (at least 3 characters)" });
    }

    // Combine prompt with style modifiers for better generation
    const styleModifier = STYLE_PROMPTS[style] || STYLE_PROMPTS['realistic'];
    const prompt = `${basePrompt}, ${styleModifier}`;

    console.log(`🎨 Generating ${style} image for user ${userId}: "${basePrompt.substring(0, 50)}..."`);

    const form = new FormData();
    form.append("prompt", prompt);

    const { data } = await axios.post(
      "https://clipdrop-api.co/text-to-image/v1",
      form,
      {
        headers: { ...form.getHeaders(), "x-api-key": process.env.CLIPDROP_API_KEY },
        responseType: "arraybuffer",
        timeout: 120000,
      }
    );

    const image = await uploadBufferToCloudinary(Buffer.from(data));

    try {
      // Save with original prompt (without style modifiers) for cleaner display
      const displayPrompt = `[${style.charAt(0).toUpperCase() + style.slice(1).replace('-', ' ')}] ${basePrompt}`;
      await sql`INSERT INTO creations (user_id, prompt, content, type, publish) VALUES (${userId}, ${displayPrompt}, ${image.secure_url}, 'image', ${publish})`;
    } catch (dbErr) {
      console.error("⚠️ Failed to save image to database:", dbErr.message);
    }

    console.log(`✅ ${style} image generated successfully`);
    res.json({ success: true, content: image.secure_url });
  } catch (err) {
    console.error('❌ Image generation error:', err.message);
    
    let message = "Failed to generate image. Please try again.";
    let statusCode = 500;

    if (err.response?.status === 429) {
      message = "Image service is busy. Please wait a moment and try again.";
      statusCode = 429;
    } else if (err.response?.status === 400) {
      message = "Invalid image description. Please try a different prompt.";
      statusCode = 400;
    } else if (err.response?.status === 402) {
      message = "Image generation quota exceeded. Please contact support.";
      statusCode = 503;
    } else if (err.code === 'ECONNABORTED') {
      message = "Image generation timed out. Please try again.";
      statusCode = 408;
    }

    res.status(statusCode).json({ success: false, message });
  }
};

export const removeImageBackground = async (req, res) => {
  try {
    const userId = getClientId(req);
    const image = req.file;

    if (!image) {
      return res.status(400).json({ success: false, message: "Please upload an image" });
    }

    if (!image.mimetype?.startsWith("image/")) {
      return res.status(400).json({ success: false, message: "Only image files are supported" });
    }

    console.log(`✂️ Removing background for user ${userId}: ${image.originalname} (${(image.size / 1024).toFixed(1)} KB)`);

    const { secure_url } = await uploadBufferToCloudinary(image.buffer, {
      transformation: [{ effect: "background_removal" }],
    });

    try {
      await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, 'Remove background from image', ${secure_url}, 'bg-remove')`;
    } catch (dbErr) {
      console.error("⚠️ Failed to save to database:", dbErr.message);
    }

    console.log(`✅ Background removed successfully`);
    res.json({ success: true, content: secure_url });
  } catch (err) {
    console.error('❌ Background removal error:', err.message);
    res.status(500).json({ success: false, message: err.message || "Failed to remove background. Please try again." });
  }
};

export const removeImageObject = async (req, res) => {
  try {
    const userId = getClientId(req);
    const rawObject = req.body?.object;
    const image = req.file;

    if (!image) {
      return res.status(400).json({ success: false, message: "Please upload an image" });
    }

    const objectToRemove = sanitizePrompt(rawObject).slice(0, MAX_OBJECT_LENGTH);

    if (!objectToRemove || objectToRemove.length < 1) {
      return res.status(400).json({ success: false, message: "Please specify what object to remove" });
    }

    if (!image.mimetype?.startsWith("image/")) {
      return res.status(400).json({ success: false, message: "Only image files are supported" });
    }

    console.log(`🧹 Removing "${objectToRemove}" for user ${userId}: ${image.originalname}`);

    const { public_id, secure_url: uploadedUrl } = await uploadBufferToCloudinary(image.buffer);

    const imageUrl = cloudinary.url(public_id, {
      transformation: [{ effect: `gen_remove:prompt_${objectToRemove}` }],
      resource_type: "image",
      secure: true
    });

    try {
      await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${"Removed " + objectToRemove + " from image"}, ${imageUrl}, 'object-remove')`;
    } catch (dbErr) {
      console.error("⚠️ Failed to save to database:", dbErr.message);
    }

    console.log(`✅ Object removed successfully`);
    res.json({ success: true, content: imageUrl });
  } catch (err) {
    console.error('❌ Object removal error:', err.message);
    res.status(500).json({ success: false, message: err.message || "Failed to remove object. Please try again." });
  }
};

const extractPdfText = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return {
      success: true,
      text: data.text || '',
      numPages: data.numpages || 0,
      info: data.info || {},
    };
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    return { success: false, text: '', error: error.message };
  }
};

export const resumeReview = async (req, res) => {
  try {
    const userId = getClientId(req);
    const resume = req.file;

    if (!resume) {
      return res.status(400).json({ success: false, message: "Please upload a resume file" });
    }

    if (resume.mimetype !== 'application/pdf') {
      return res.status(400).json({ success: false, message: "Only PDF files are supported" });
    }

    if (resume.size > 5 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: "File size must be less than 5MB" });
    }

    console.log(`📄 Processing resume for user ${userId}: ${resume.originalname} (${(resume.size / 1024).toFixed(1)} KB)`);
    
    const pdfResult = await extractPdfText(resume.buffer);
    
    if (!pdfResult.success) {
      return res.status(400).json({ success: false, message: "Could not read PDF. Please ensure it's a valid, text-based PDF." });
    }

    const resumeText = pdfResult.text.trim();
    
    if (!resumeText || resumeText.length < 50) {
      return res.status(400).json({ success: false, message: "Could not extract text from PDF. The file may be image-based or empty." });
    }

    const wordCount = resumeText.split(/\s+/).filter(w => w.length > 0).length;
    console.log(`📊 Extracted ${wordCount} words from ${pdfResult.numPages} page(s)`);

    const reviewPrompt = `You are an expert career coach and resume reviewer. Analyze the following resume and provide a comprehensive, actionable review.

RESUME CONTENT:
${resumeText.substring(0, 8000)}

PROVIDE A DETAILED REVIEW WITH THE FOLLOWING SECTIONS:

## 📊 Overall Assessment
- Give an overall score out of 10
- Summarize the resume's effectiveness in 2-3 sentences

## ✅ Strengths
- List 3-5 specific things the resume does well
- Be specific with examples from the resume

## ⚠️ Areas for Improvement
- List 3-5 specific areas that need work
- Provide actionable suggestions for each

## 🎯 ATS Optimization Tips
- Is the resume ATS-friendly?
- Suggest keyword improvements
- Comment on formatting for ATS systems

## 📝 Content Recommendations
- Are achievements quantified with numbers/metrics?
- Is the language action-oriented?
- Are there any missing sections?

## 🔧 Quick Fixes
- List 3-5 immediate changes that would improve this resume

## 💡 Final Recommendations
- Provide 2-3 priority actions to take

Be constructive, specific, and helpful. Use the person's actual content in your examples.`;

    const content = await callGemini({ prompt: reviewPrompt, maxTokens: 2500, timeout: 90000, temperature: 0.7 });

    if (!content || content.length < 100) {
      throw new Error("Failed to generate a complete review. Please try again.");
    }

    console.log(`✅ Resume review generated (${content.split(/\s+/).length} words)`);

    try {
      await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, 'Resume Review', ${content}, 'resume-review')`;
    } catch (dbErr) {
      console.error("⚠️ Failed to save review to database:", dbErr.message);
    }

    res.json({ success: true, content, meta: { wordCount, pages: pdfResult.numPages } });
  } catch (err) {
    console.error('❌ Resume review error:', err.message);
    const statusCode = err.isRateLimited ? 429 : err.isTimeout ? 408 : 500;
    res.status(statusCode).json({ success: false, message: err.message || "An error occurred while reviewing the resume" });
  }
};
