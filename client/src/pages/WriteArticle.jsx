import React, { useState, useRef, useEffect } from 'react'
import { Loader, PenTool, Copy, Check, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import api from '../utils/api'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useCreations } from '../context/CreationsContext'
import toast from 'react-hot-toast'
import { copyToClipboard, getErrorMessage } from '../utils/helpers'

const WriteArticle = () => {
  const [prompt, setPrompt] = useState('')
  const [length, setLength] = useState(500)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [copied, setCopied] = useState(false)
  const [wordCount, setWordCount] = useState(0)
  const { isDark } = useTheme()
  const { getToken } = useAuth()
  const { isSignedIn, user } = useUser()
  const { addCreation } = useCreations()
  const navigate = useNavigate()
  
  const isSubmittingRef = useRef(false)
  const abortControllerRef = useRef(null)
  const lastRequestTimeRef = useRef(0)

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  useEffect(() => {
    if (result) {
      const words = result.trim().split(/\s+/).filter(w => w.length > 0).length
      setWordCount(words)
    } else {
      setWordCount(0)
    }
  }, [result])

  const generateArticle = async () => {
    if (!isSignedIn) {
      toast.error('Please login to generate articles')
      navigate('/sign-in')
      return
    }

    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt) {
      toast.error('Please enter a topic')
      return
    }

    if (trimmedPrompt.length < 3) {
      toast.error('Topic must be at least 3 characters')
      return
    }

    const now = Date.now()
    if (now - lastRequestTimeRef.current < 3000) {
      return
    }
    lastRequestTimeRef.current = now

    if (isSubmittingRef.current) return
    isSubmittingRef.current = true

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()

    setLoading(true)
    try {
      const token = await getToken()
      const { data } = await api.post('/api/ai/generate-article', 
        { prompt: trimmedPrompt, length, userId: user?.id },
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: abortControllerRef.current.signal,
          timeout: 180000
        }
      )

      if (data.success) {
        setResult(data.content)
        toast.success(`Article generated! (${data.wordCount || 'N/A'} words)`)
        // Add to creations for real-time update
        addCreation({
          id: Date.now(),
          user_id: user?.id,
          prompt: trimmedPrompt,
          content: data.content,
          type: 'article',
          created_at: new Date().toISOString()
        })
      } else {
        toast.error(data.message || 'Failed to generate article')
      }
    } catch (error) {
      const message = getErrorMessage(error)
      if (message) {
        toast.error(message)
      }
    } finally {
      setLoading(false)
      isSubmittingRef.current = false
    }
  }

  const handleCopy = async () => {
    const success = await copyToClipboard(result, toast)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const lengthOptions = [
    { value: 500, label: 'Short', description: '~500 words' },
    { value: 1000, label: 'Medium', description: '~1000 words' },
    { value: 2000, label: 'Long', description: '~2000 words' },
  ]

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'}`}>
            <PenTool className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>AI Article Writer</h1>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Generate high-quality, SEO-optimized articles</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-6 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Article Topic
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe what you want to write about. Be specific for better results..."
                className={`w-full p-4 border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder-slate-400 ${isDark ? 'bg-slate-900 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                rows={5}
                maxLength={5000}
              />
              <p className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                {prompt.length}/5000 characters
              </p>
            </div>

            <div>
              <label className={`block text-sm font-semibold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Article Length
              </label>
              <div className="grid grid-cols-3 gap-3">
                {lengthOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setLength(option.value)}
                    className={`p-3 rounded-xl border-2 transition-all text-center cursor-pointer ${
                      length === option.value
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                        : isDark 
                          ? 'border-slate-600 hover:border-slate-500 text-slate-400' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <div className="font-semibold text-sm">{option.label}</div>
                    <div className="text-xs opacity-70">{option.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={generateArticle}
              disabled={loading || !prompt.trim()}
              className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-3 font-semibold transition-all shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Generating Article...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Article
                </>
              )}
            </button>
          </div>
        </div>

        <div className={`rounded-2xl border p-6 flex flex-col ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <PenTool className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              Generated Article
            </h3>
            {result && (
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${isDark ? 'text-slate-400 hover:text-white bg-slate-700 hover:bg-slate-600' : 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200'}`}
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto max-h-[60vh] hide-scrollbar">
            {result ? (
              <div className={`prose max-w-none prose-lg ${isDark ? 'dark' : ''}`}>
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({node, ...props}) => <h1 className="text-2xl font-bold mb-4 pb-2 border-b-2 border-slate-200 dark:border-slate-600" {...props} />,
                    h2: ({node, ...props}) => <h2 className="text-xl font-bold mt-6 mb-3 text-emerald-700 dark:text-emerald-400" {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-lg font-semibold mt-5 mb-2" {...props} />,
                    h4: ({node, ...props}) => <h4 className="text-base font-semibold mt-4 mb-2" {...props} />,
                    p: ({node, ...props}) => <p className="mb-4 leading-relaxed" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-bold text-slate-900 dark:text-white" {...props} />,
                    em: ({node, ...props}) => <em className="italic" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-4 space-y-2" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-4 space-y-2" {...props} />,
                    li: ({node, ...props}) => <li className="leading-relaxed" {...props} />,
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-emerald-500 pl-4 py-2 my-4 bg-slate-50 dark:bg-slate-700/50 rounded-r-lg italic" {...props} />,
                    code: ({node, inline, ...props}) => inline 
                      ? <code className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-sm font-mono text-emerald-700 dark:text-emerald-300" {...props} />
                      : <code {...props} />,
                    pre: ({node, ...props}) => <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl overflow-x-auto my-4 text-sm" {...props} />,
                    hr: ({node, ...props}) => <hr className="my-6 border-slate-200 dark:border-slate-600" {...props} />,
                    a: ({node, ...props}) => <a className="text-emerald-600 dark:text-emerald-400 underline hover:text-emerald-700 dark:hover:text-emerald-300" {...props} />,
                  }}
                >
                  {result}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                  <PenTool className={`w-8 h-8 ${isDark ? 'text-slate-500' : 'text-slate-300'}`} />
                </div>
                <h4 className={`font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>No article yet</h4>
                <p className={`text-sm max-w-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Enter a topic and click generate to create your article
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default WriteArticle
