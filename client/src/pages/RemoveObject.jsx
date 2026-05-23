import React, { useState, useRef, useEffect } from 'react'
import { Loader, Eraser, Upload, Download, X, Sparkles } from 'lucide-react'
import api from '../utils/api'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useCreations } from '../context/CreationsContext'
import toast from 'react-hot-toast'
import { downloadImage, getErrorMessage, formatFileSize } from '../utils/helpers'

const RemoveObject = () => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [object, setObject] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const { isDark } = useTheme()
  const { getToken } = useAuth()
  const { isSignedIn, user } = useUser()
  const { addCreation } = useCreations()
  const navigate = useNavigate()

  const isSubmittingRef = useRef(false)
  const abortControllerRef = useRef(null)
  const previewUrlRef = useRef(null)
  const lastRequestTimeRef = useRef(0)

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  const setPreviewUrl = (file) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }
    const url = URL.createObjectURL(file)
    previewUrlRef.current = url
    setPreview(url)
  }

  const validateFile = (file) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return false
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB')
      return false
    }
    return true
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file && validateFile(file)) {
      setSelectedFile(file)
      setPreviewUrl(file)
      setResult('')
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && validateFile(file)) {
      setSelectedFile(file)
      setPreviewUrl(file)
      setResult('')
    }
  }

  const removeObject = async () => {
    if (!isSignedIn) {
      toast.error('Please login to remove objects')
      navigate('/sign-in')
      return
    }

    if (!selectedFile) {
      toast.error('Please select an image')
      return
    }

    const trimmedObject = object.trim()
    if (!trimmedObject) {
      toast.error('Please describe the object to remove')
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
      formData.append('image', selectedFile)
      formData.append('object', trimmedObject)
      formData.append('userId', user?.id || '')

      const { data } = await api.post('/api/ai/remove-image-object', 
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          signal: abortControllerRef.current.signal,
          timeout: 180000
        }
      )

      if (data.success) {
        setResult(data.content)
        toast.success('Object removed successfully!')
        // Add to creations for real-time update
        addCreation({
          id: Date.now(),
          user_id: user?.id,
          prompt: `Removed ${trimmedObject} from image`,
          content: data.content,
          type: 'object-remove',
          created_at: new Date().toISOString()
        })
      } else {
        toast.error(data.message || 'Failed to remove object')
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
    await downloadImage(result, `omniai-object-removed-${Date.now()}.png`, toast)
  }

  const clearFile = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setSelectedFile(null)
    setPreview(null)
    setResult('')
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-rose-900/30' : 'bg-rose-100'}`}>
            <Eraser className="w-5 h-5 text-rose-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Object Remover</h1>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Seamlessly erase unwanted objects from photos</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-6 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Upload Image
              </label>
              
              {!preview ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${isDark ? 'border-slate-600 hover:border-rose-500 bg-slate-900' : 'border-slate-300 hover:border-rose-400 bg-slate-50'}`}
                >
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className={`w-10 h-10 mx-auto mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                  <p className={`font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    Drop your image here or click to browse
                  </p>
                  <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>PNG, JPG, JPEG up to 10MB</p>
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={preview}
                    alt="Preview"
                    className={`w-full h-48 object-contain rounded-xl ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}
                  />
                  <button
                    onClick={clearFile}
                    className="absolute top-2 right-2 p-1.5 bg-slate-900/80 text-white rounded-lg hover:bg-slate-900 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {selectedFile?.name} ({formatFileSize(selectedFile?.size || 0)})
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Object to Remove
              </label>
              <input
                type="text"
                value={object}
                onChange={(e) => setObject(e.target.value)}
                placeholder="e.g., person, car, tree, watermark..."
                className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all placeholder-slate-400 ${isDark ? 'bg-slate-900 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                maxLength={200}
              />
              <p className={`text-xs mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                Be specific about what you want to remove from the image
              </p>
            </div>

            <button
              onClick={removeObject}
              disabled={loading || !selectedFile || !object.trim()}
              className="w-full py-4 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl hover:from-rose-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-3 font-semibold transition-all shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Removing Object...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Remove Object
                </>
              )}
            </button>
          </div>
        </div>

        <div className={`rounded-2xl border p-6 flex flex-col ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <Eraser className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              Result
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
                alt="Object removed"
                className="w-full h-auto max-h-[50vh] object-contain rounded-xl"
                onError={(e) => {
                  e.target.onerror = null
                  toast.error('Failed to load result image')
                }}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                  <Eraser className={`w-8 h-8 ${isDark ? 'text-slate-500' : 'text-slate-300'}`} />
                </div>
                <h4 className={`font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>No result yet</h4>
                <p className={`text-sm max-w-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Upload an image and specify an object to remove
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default RemoveObject
