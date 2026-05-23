import React, { useState, useRef, useEffect } from 'react'
import { Loader, Type, Copy, Check, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import api from '../utils/api'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useCreations } from '../context/CreationsContext'
import toast from 'react-hot-toast'
import { copyToClipboard, getErrorMessage } from '../utils/helpers'

const BlogTitles = () => {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [copied, setCopied] = useState(false)
  const [titleCount, setTitleCount] = useState(0)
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
      const lines = result.split('\n').filter(line => line.trim().match(/^\d+\./))
      setTitleCount(lines.length)
    } else {
      setTitleCount(0)
    }
  }, [result])

  const generateTitles = async () => {
    if (!isSignedIn) {
      toast.error('Please login to generate blog titles')
      navigate('/sign-in')
      return
    }

    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt) {
      toast.error('Please enter a topic')
      return
    }

    if (trimmedPrompt.length < 2) {
      toast.error('Topic must be at least 2 characters')
      return
    }

    const now = Date.now()
    if (now - lastRequestTimeRef.current < 3000) return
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
      const { data } = await api.post('/api/ai/generate-blog-title', 
        { prompt: trimmedPrompt, userId: user?.id },
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: abortControllerRef.current.signal,
          timeout: 120000
        }
      )

      if (data.success) {
        setResult(data.content)
        toast.success(`${data.count || 'Blog'} titles generated!`)
        // Add to creations for real-time update
        addCreation({
          id: Date.now(),
          user_id: user?.id,
          prompt: trimmedPrompt,
          content: data.content,
          type: 'blog-title',
          created_at: new Date().toISOString()
        })
      } else {
        toast.error(data.message || 'Failed to generate titles')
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

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-violet-900/30' : 'bg-violet-100'}`}>
            <Type className="w-5 h-5 text-violet-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Blog Title Generator</h1>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Create attention-grabbing headlines that convert</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-6 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Blog Topic
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your blog topic or main idea. Include keywords and target audience for better results..."
                className={`w-full p-4 border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all placeholder-slate-400 ${isDark ? 'bg-slate-900 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                rows={5}
                maxLength={2000}
              />
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                Tip: Include keywords, target audience, and main themes for better results
              </p>
            </div>

            <button
              onClick={generateTitles}
              disabled={loading || !prompt.trim()}
              className="w-full py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-3 font-semibold transition-all shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Generating Titles...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Titles
                </>
              )}
            </button>
          </div>
        </div>

        <div className={`rounded-2xl border p-6 flex flex-col ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <Type className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              Generated Titles
              {titleCount > 0 && (
                <span className={`text-xs font-normal px-2 py-0.5 rounded-full ${isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                  {titleCount} titles
                </span>
              )}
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
              <div className={`prose max-w-none ${isDark ? 'dark' : ''}`}>
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-4 pb-2 border-b-2 border-slate-200 dark:border-slate-600" {...props} />,
                    h2: ({node, ...props}) => <h2 className="text-lg font-bold mt-4 mb-2 text-violet-700 dark:text-violet-400" {...props} />,
                    p: ({node, ...props}) => <p className="mb-3 leading-relaxed" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-bold text-slate-900 dark:text-white" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-none space-y-3 mb-4" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-none space-y-3 mb-4" {...props} />,
                    li: ({node, children, ...props}) => (
                      <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" {...props}>
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-900/50 text-violet-600 dark:text-violet-400 flex items-center justify-center text-sm font-semibold">
                          {props['data-index'] || '•'}
                        </span>
                        <span className="flex-1 font-medium text-slate-800 dark:text-slate-200">{children}</span>
                      </li>
                    ),
                  }}
                >
                  {result}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                  <Type className={`w-8 h-8 ${isDark ? 'text-slate-500' : 'text-slate-300'}`} />
                </div>
                <h4 className={`font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>No titles yet</h4>
                <p className={`text-sm max-w-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Enter a topic and click generate to create catchy titles
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BlogTitles
