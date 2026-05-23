import React, { createContext, useContext, useState, useCallback, useRef } from 'react'
import { useAuth, useUser } from '@clerk/clerk-react'
import api from '../utils/api'

const CreationsContext = createContext()

export const useCreations = () => {
  const context = useContext(CreationsContext)
  if (!context) {
    throw new Error('useCreations must be used within a CreationsProvider')
  }
  return context
}

export const CreationsProvider = ({ children }) => {
  const { getToken } = useAuth()
  const { user } = useUser()
  const [creations, setCreations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasFetched, setHasFetched] = useState(false)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 0,
    hasMore: false,
    hasPrev: false
  })
  const abortControllerRef = useRef(null)

  const fetchCreations = useCallback(async (force = false, page = 1) => {
    if (hasFetched && !force && page === pagination.page) {
      return
    }

    // Wait for user to be loaded
    if (!user?.id) {
      return
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()

    setLoading(true)
    setError(null)

    try {
      const token = await getToken()
      if (!token) {
        setError('Please sign in to view your creations')
        setLoading(false)
        return
      }

      const response = await api.get(
        `/api/user/get-user-creations?userId=${encodeURIComponent(user.id)}&page=${page}&limit=5`, 
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: abortControllerRef.current.signal
        }
      )

      if (response.data.success) {
        setCreations(response.data.creations)
        const paginationData = response.data.pagination || {
          page,
          limit: 5,
          total: response.data.creations.length,
          totalPages: 1,
          hasMore: false
        }
        setPagination({
          ...paginationData,
          hasPrev: page > 1,
          hasMore: page < paginationData.totalPages
        })
        setHasFetched(true)
      } else {
        setError(response.data.message || 'Failed to fetch creations')
      }
    } catch (err) {
      if (err.name === 'CanceledError' || err.name === 'AbortError') {
        return
      }
      setError('Failed to load your creations')
    } finally {
      setLoading(false)
    }
  }, [getToken, hasFetched, user?.id, pagination.page])

  const goToNextPage = useCallback(async () => {
    if (loading || !pagination.hasMore) return
    await fetchCreations(true, pagination.page + 1)
  }, [fetchCreations, loading, pagination.hasMore, pagination.page])

  const goToPrevPage = useCallback(async () => {
    if (loading || !pagination.hasPrev) return
    await fetchCreations(true, pagination.page - 1)
  }, [fetchCreations, loading, pagination.hasPrev, pagination.page])

  const goToPage = useCallback(async (page) => {
    if (loading || page < 1 || page > pagination.totalPages) return
    await fetchCreations(true, page)
  }, [fetchCreations, loading, pagination.totalPages])

  const addCreation = useCallback((newCreation) => {
    // Add new creation to the beginning (only if on first page)
    if (pagination.page === 1) {
      setCreations(prev => [newCreation, ...prev.slice(0, 4)])
    }
    setPagination(prev => ({
      ...prev,
      total: prev.total + 1,
      totalPages: Math.ceil((prev.total + 1) / prev.limit)
    }))
  }, [pagination.page])

  const refreshCreations = useCallback(() => {
    setHasFetched(false)
    return fetchCreations(true, 1)
  }, [fetchCreations])

  const clearCache = useCallback(() => {
    setCreations([])
    setHasFetched(false)
    setError(null)
    setPagination({
      page: 1,
      limit: 5,
      total: 0,
      totalPages: 0,
      hasMore: false,
      hasPrev: false
    })
  }, [])

  return (
    <CreationsContext.Provider value={{
      creations,
      loading,
      error,
      hasFetched,
      pagination,
      fetchCreations,
      refreshCreations,
      goToNextPage,
      goToPrevPage,
      goToPage,
      addCreation,
      clearCache
    }}>
      {children}
    </CreationsContext.Provider>
  )
}
