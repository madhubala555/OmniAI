import React, { useState, useRef, useEffect } from 'react'
import { Loader, FileText, Copy, Check, X, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import api from '../utils/api'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useCreations } from '../context/CreationsContext'
import toast from 'react-hot-toast'
import { copyToClipboard, getErrorMessage, formatFileSize } from '../utils/helpers'

const ReviewResume = () => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [copied, setCopied] = useState(false)
  const [meta, setMeta] = useState(null)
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

  const validateFile = (file) => {
    if (file.type !== 'application/pdf') {
      toast.error('Please select a PDF file')
      return false
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB')
      return false
    }
    return true
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file && validateFile(file)) {
      setSelectedFile(file)
      setResult('')
      setMeta(null)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && validateFile(file)) {
      setSelectedFile(file)
      setResult('')
      setMeta(null)
    }
  }

  const reviewResume = async () => {
    if (!isSignedIn) {
      toast.error('Please login to review resumes')
      navigate('/sign-in')
      return
    }

    if (!selectedFile) {
      toast.error('Please select a resume file')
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
      const formData = new FormData()
      formData.append('resume', selectedFile)
      formData.append('userId', user?.id || '')

      const { data } = await api.post('/api/ai/resume-review', 
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          signal: abortControllerRef.current.signal,
          timeout: 120000
        }
      )

      if (data.success) {
        setResult(data.content)
        setMeta(data.meta)
        toast.success('Resume reviewed successfully!')
        // Add to creations for real-time update
        addCreation({
          id: Date.now(),
          user_id: user?.id,
          prompt: 'Resume Review',
          content: data.content,
          type: 'resume-review',
          created_at: new Date().toISOString()
        })
      } else {
        toast.error(data.message || 'Failed to review resume')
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

  const clearFile = () => {
    setSelectedFile(null)
    setResult('')
    setMeta(null)
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-cyan-900/30' : 'bg-cyan-100'}`}>
            <FileText className="w-5 h-5 text-cyan-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Resume Review</h1>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Get professional AI feedback on your resume</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-6 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Upload Resume
              </label>
              
              {!selectedFile ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${isDark ? 'border-slate-600 hover:border-cyan-500 bg-slate-900' : 'border-slate-300 hover:border-cyan-400 bg-slate-50'}`}
                >
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept=".pdf"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <FileText className={`w-10 h-10 mx-auto mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                  <p className={`font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    Drop your PDF resume here or click to browse
                  </p>
                  <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>PDF files only (max 5MB)</p>
                </div>
              ) : (
                <div className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? 'bg-cyan-900/20 border-cyan-800' : 'bg-cyan-50 border-cyan-200'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-cyan-900/50' : 'bg-cyan-100'}`}>
                      <FileText className="w-5 h-5 text-cyan-500" />
                    </div>
                    <div>
                      <p className={`font-medium text-sm truncate max-w-[200px] ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {selectedFile.name}
                      </p>
                      <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={clearFile}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isDark ? 'hover:bg-slate-700' : 'hover:bg-cyan-100'}`}
                  >
                    <X className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={reviewResume}
              disabled={loading || !selectedFile}
              className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:from-cyan-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-3 font-semibold transition-all shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Reviewing Resume...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Review Resume
                </>
              )}
            </button>
          </div>
        </div>

        <div className={`rounded-2xl border p-6 flex flex-col ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <FileText className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              AI Analysis
              {meta && (
                <span className={`text-xs font-normal px-2 py-0.5 rounded-full ${isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                  {meta.wordCount} words, {meta.pages} page{meta.pages !== 1 ? 's' : ''}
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
                    h2: ({node, ...props}) => <h2 className="text-lg font-bold mt-5 mb-2 text-cyan-700 dark:text-cyan-400" {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-base font-semibold mt-4 mb-2" {...props} />,
                    p: ({node, ...props}) => <p className="mb-3 leading-relaxed" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-bold text-slate-900 dark:text-white" {...props} />,
                    em: ({node, ...props}) => <em className="italic" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4 space-y-1.5" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-4 space-y-1.5" {...props} />,
                    li: ({node, ...props}) => <li className="leading-relaxed" {...props} />,
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-cyan-500 pl-4 py-2 my-4 bg-slate-50 dark:bg-slate-700/50 rounded-r-lg italic" {...props} />,
                    code: ({node, inline, ...props}) => inline 
                      ? <code className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-sm font-mono text-cyan-700 dark:text-cyan-300" {...props} />
                      : <code {...props} />,
                    hr: ({node, ...props}) => <hr className="my-5 border-slate-200 dark:border-slate-600" {...props} />,
                  }}
                >
                  {result}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                  <FileText className={`w-8 h-8 ${isDark ? 'text-slate-500' : 'text-slate-300'}`} />
                </div>
                <h4 className={`font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>No analysis yet</h4>
                <p className={`text-sm max-w-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Upload your resume and click review to get AI feedback
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReviewResume
