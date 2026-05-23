import React, { useState, useRef, useEffect } from 'react'
import { Loader, Image as ImageIcon, Download, Sparkles } from 'lucide-react'
import api from '../utils/api'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useCreations } from '../context/CreationsContext'
import toast from 'react-hot-toast'
import { downloadImage, getErrorMessage } from '../utils/helpers'

const IMAGE_STYLES = [
  { id: 'realistic', label: 'Realistic', description: 'Photorealistic imagery' },
  { id: 'anime', label: 'Anime', description: 'Japanese anime style' },
  { id: 'cartoon', label: 'Cartoon', description: 'Colorful cartoon style' },
  { id: '3d-render', label: '3D Render', description: 'Modern 3D graphics' },
  { id: 'ghibli', label: 'Ghibli', description: 'Studio Ghibli aesthetic' },
  { id: 'digital-art', label: 'Digital Art', description: 'Modern digital artwork' },
  { id: 'oil-painting', label: 'Oil Painting', description: 'Classic oil painting' },
  { id: 'sketch', label: 'Sketch', description: 'Hand-drawn sketch' },
  { id: 'cinematic', label: 'Cinematic', description: 'Movie-like visuals' },
  { id: 'minimal', label: 'Minimal', description: 'Clean minimalist design' },
]

const GenerateImages = () => {
  const [prompt, setPrompt] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('realistic')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [publish, setPublish] = useState(false)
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

  const generateImage = async () => {
    if (!isSignedIn) {
      toast.error('Please login to generate images')
      navigate('/sign-in')
      return
    }

    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt) {
      toast.error('Please enter a description')
      return
    }

    if (trimmedPrompt.length < 3) {
      toast.error('Description must be at least 3 characters')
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
      const { data } = await api.post('/api/ai/generate-image', 
        { prompt: trimmedPrompt, style: selectedStyle, publish, userId: user?.id },
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: abortControllerRef.current.signal,
          timeout: 180000
        }
      )

      if (data.success) {
        setResult(data.content)
        toast.success('Image generated successfully!')
        // Add to creations for real-time update
        addCreation({
          id: Date.now(),
          user_id: user?.id,
          prompt: trimmedPrompt,
          content: data.content,
          type: 'image',
          created_at: new Date().toISOString()
        })
      } else {
        toast.error(data.message || 'Failed to generate image')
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

  const handleDownload = async () => {
    await downloadImage(result, `omniai-image-${Date.now()}.png`, toast)
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-amber-900/30' : 'bg-amber-100'}`}>
            <ImageIcon className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>AI Image Generator</h1>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Transform text descriptions into stunning visuals</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-6 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Image Description
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the image you want to create. Be detailed about style, colors, composition, and mood..."
                className={`w-full p-4 border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all placeholder-slate-400 ${isDark ? 'bg-slate-900 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                rows={5}
                maxLength={2000}
              />
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                Tip: Include details about colors, lighting, and composition for better results
              </p>
            </div>

            {/* Style Selection */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Art Style
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {IMAGE_STYLES.map((style) => (
                  <label
                    key={style.id}
                    className={`relative flex items-center justify-center px-3 py-2.5 rounded-lg cursor-pointer transition-all border-2 ${
                      selectedStyle === style.id
                        ? 'border-amber-500 bg-amber-500/10'
                        : isDark
                          ? 'border-slate-600 hover:border-slate-500 bg-slate-900'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="imageStyle"
                      value={style.id}
                      checked={selectedStyle === style.id}
                      onChange={(e) => setSelectedStyle(e.target.value)}
                      className="sr-only"
                    />
                    <span className={`text-xs font-medium text-center ${
                      selectedStyle === style.id
                        ? 'text-amber-500'
                        : isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      {style.label}
                    </span>
                    {selectedStyle === style.id && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 rounded-full flex items-center justify-center">
                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </label>
                ))}
              </div>
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                Selected: <span className="font-medium text-amber-500">{IMAGE_STYLES.find(s => s.id === selectedStyle)?.description}</span>
              </p>
            </div>

            <div className={`flex items-center justify-between p-4 rounded-xl ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>
              <div>
                <div className={`font-medium text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>Share to Community</div>
                <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Let others see and like your creation</div>
              </div>
              <button
                onClick={() => setPublish(!publish)}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                  publish ? 'bg-orange-500' : isDark ? 'bg-slate-600' : 'bg-slate-300'
                }`}
              >
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-200 ${
                  publish ? 'left-[22px]' : 'left-0.5'
                }`} />
              </button>
            </div>

            <button
              onClick={generateImage}
              disabled={loading || !prompt.trim()}
              className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-3 font-semibold transition-all shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Generating Image...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Image
                </>
              )}
            </button>
          </div>
        </div>

        <div className={`rounded-2xl border p-6 flex flex-col ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <ImageIcon className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              Generated Image
            </h3>
            {result && (
              <button
                onClick={handleDownload}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${isDark ? 'text-slate-400 hover:text-white bg-slate-700 hover:bg-slate-600' : 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200'}`}
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            )}
          </div>

          <div className="flex-1 overflow-hidden">
            {result ? (
              <img
                src={result}
                alt="Generated"
                className="w-full h-auto max-h-[60vh] object-contain rounded-xl"
                onError={(e) => {
                  e.target.onerror = null
                  toast.error('Failed to load image')
                }}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                  <ImageIcon className={`w-8 h-8 ${isDark ? 'text-slate-500' : 'text-slate-300'}`} />
                </div>
                <h4 className={`font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>No image yet</h4>
                <p className={`text-sm max-w-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Enter a description and click generate to create your image
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default GenerateImages
