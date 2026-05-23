import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Heart, Share2, Users, Loader } from 'lucide-react'
import api from '../utils/api'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useTheme } from '../context/ThemeContext'
import toast from 'react-hot-toast'
import { copyToClipboard, getErrorMessage, truncateText } from '../utils/helpers'

const Community = () => {
  const [creations, setCreations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { isDark } = useTheme()
  const { getToken } = useAuth()
  const { user } = useUser()

  const abortControllerRef = useRef(null)
  const likingIdsRef = useRef(new Set())

  const getPublishedCreations = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()

    setLoading(true)
    setError(null)
    try {
      const token = await getToken()
      const { data } = await api.get(`/api/user/get-published-creations?userId=${encodeURIComponent(user?.id || '')}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: abortControllerRef.current.signal
      })

      if (data.success) {
        setCreations(data.creations || [])
      } else {
        setError(data.message || 'Failed to load creations')
      }
    } catch (error) {
      const message = getErrorMessage(error)
      if (message) {
        setError(message)
      }
    } finally {
      setLoading(false)
    }
  }, [getToken])

  const toggleLike = async (creationId) => {
    if (likingIdsRef.current.has(creationId)) return
    likingIdsRef.current.add(creationId)

    const userId = user?.id
    
    setCreations(prev => prev.map(creation => {
      if (creation.id === creationId) {
        const currentLikes = creation.likes || []
        const isLiked = currentLikes.includes(userId)
        return {
          ...creation,
          likes: isLiked 
            ? currentLikes.filter(id => id !== userId)
            : [...currentLikes, userId]
        }
      }
      return creation
    }))

    try {
      const token = await getToken()
      const { data } = await api.post('/api/user/toggle-like-creation',
        { id: creationId, userId: user?.id },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (!data.success) {
        setCreations(prev => prev.map(creation => {
          if (creation.id === creationId) {
            const currentLikes = creation.likes || []
            const isLiked = currentLikes.includes(userId)
            return {
              ...creation,
              likes: isLiked 
                ? currentLikes.filter(id => id !== userId)
                : [...currentLikes, userId]
            }
          }
          return creation
        }))
        toast.error(data.message || 'Failed to update like')
      }
    } catch (error) {
      setCreations(prev => prev.map(creation => {
        if (creation.id === creationId) {
          const currentLikes = creation.likes || []
          const isLiked = currentLikes.includes(userId)
          return {
            ...creation,
            likes: isLiked 
              ? currentLikes.filter(id => id !== userId)
              : [...currentLikes, userId]
          }
        }
        return creation
      }))
      toast.error('Failed to update like')
    } finally {
      likingIdsRef.current.delete(creationId)
    }
  }

  const handleShare = async (creation) => {
    const shareUrl = creation.type === 'image' ? creation.content : window.location.href
    const shareText = `Check out this AI creation: ${truncateText(creation.prompt, 50)}`
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: truncateText(creation.prompt, 50),
          text: shareText,
          url: shareUrl
        })
      } catch (error) {
        if (error.name !== 'AbortError') {
          await copyToClipboard(shareUrl, toast)
        }
      }
    } else {
      await copyToClipboard(shareUrl, toast)
    }
  }

  useEffect(() => {
    getPublishedCreations()
    
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [getPublishedCreations])

  const isLikedByUser = (creation) => {
    return creation.likes?.includes(user?.id)
  }

  const getTypeLabel = (type) => {
    const labels = {
      'article': 'Article',
      'blog-title': 'Blog Titles',
      'image': 'Image',
      'resume-review': 'Resume Review',
      'bg-remove': 'Background Removal',
      'object-remove': 'Object Removal'
    }
    return labels[type] || type
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-purple-900/30' : 'bg-purple-100'}`}>
            <Users className="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Community</h1>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Discover and get inspired by AI creations</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader className={`w-8 h-8 animate-spin mx-auto mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
            <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>Loading creations...</p>
          </div>
        </div>
      ) : error ? (
        <div className={`rounded-2xl border p-12 text-center ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-red-900/30' : 'bg-red-50'}`}>
            <Users className="w-8 h-8 text-red-500" />
          </div>
          <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Failed to load</h3>
          <p className={`max-w-sm mx-auto mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {error}
          </p>
          <button
            onClick={getPublishedCreations}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-lg hover:from-purple-700 hover:to-fuchsia-700 transition-colors font-medium text-sm cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : creations.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
            <Users className={`w-8 h-8 ${isDark ? 'text-slate-500' : 'text-slate-300'}`} />
          </div>
          <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>No creations yet</h3>
          <p className={`max-w-sm mx-auto ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Be the first to share your AI creations with the community!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {creations.map((creation) => (
            <div 
              key={creation.id} 
              className={`rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-lg ${isDark ? 'bg-slate-800 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300'}`}
            >
              {creation.type === 'image' || creation.type === 'bg-remove' || creation.type === 'object-remove' ? (
                <div className={`relative aspect-square ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
                  <img 
                    src={creation.content} 
                    alt={creation.prompt} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null
                      e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23374151" width="100" height="100"/><text x="50" y="50" text-anchor="middle" dy=".3em" fill="%239ca3af" font-size="12">Failed to load</text></svg>'
                    }}
                  />
                </div>
              ) : (
                <div className={`p-4 border-b ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-gradient-to-br from-slate-50 to-slate-100 border-slate-100'}`}>
                  <p className={`text-sm line-clamp-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    {truncateText(creation.content, 200)}
                  </p>
                </div>
              )}
              
              <div className="p-4">
                <div className="mb-3">
                  <p className={`font-medium text-sm line-clamp-2 mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {truncateText(creation.prompt, 100)}
                  </p>
                  <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                    {getTypeLabel(creation.type)}
                  </span>
                </div>
                
                <div className={`flex items-center justify-between pt-3 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                  <button
                    onClick={() => toggleLike(creation.id)}
                    className={`flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      isLikedByUser(creation)
                        ? 'text-rose-500'
                        : isDark ? 'text-slate-400 hover:text-rose-500' : 'text-slate-500 hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLikedByUser(creation) ? 'fill-current' : ''}`} />
                    {creation.likes?.length || 0}
                  </button>
                  
                  <button 
                    onClick={() => handleShare(creation)}
                    className={`flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Community
