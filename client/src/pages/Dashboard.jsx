import React, { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useTheme } from '../context/ThemeContext'
import { useCreations } from '../context/CreationsContext'
import { Link, useOutletContext } from 'react-router-dom'
import { 
  Sparkles, 
  ChevronDown, 
  ChevronLeft,
  ChevronRight,
  PenTool, 
  Type, 
  Image, 
  FileText, 
  Scissors,
  Eraser,
  Loader,
  Clock,
  RefreshCcw,
  ArrowRight,
  Zap,
  Star
} from 'lucide-react'

const Dashboard = () => {
  const { user } = useUser()
  const { isDark } = useTheme()
  const { tools } = useOutletContext() || { tools: [] }
  const { creations, loading, error, fetchCreations, refreshCreations, goToNextPage, goToPrevPage, pagination, hasFetched } = useCreations()
  const [greeting, setGreeting] = useState('Hello')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good morning')
    else if (hour < 18) setGreeting('Good afternoon')
    else setGreeting('Good evening')
  }, [])

  // Fetch creations when user is available and not already fetched
  useEffect(() => {
    if (user?.id && !hasFetched) {
      fetchCreations()
    }
  }, [fetchCreations, hasFetched, user?.id])

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id)
  }

  const getTypeIcon = (type) => {
    const icons = { 'article': PenTool, 'blog-title': Type, 'image': Image, 'resume-review': FileText, 'bg-remove': Scissors, 'object-remove': Eraser }
    return icons[type] || Sparkles
  }

  const getTypeLabel = (type) => {
    const labels = { 'article': 'Article', 'blog-title': 'Blog Titles', 'image': 'Image', 'resume-review': 'Resume Review', 'bg-remove': 'Background Removal', 'object-remove': 'Object Removal' }
    return labels[type] || 'Creation'
  }

  const getTypeColor = (type) => {
    const colors = {
      'article': { bg: isDark ? 'bg-blue-900/30' : 'bg-blue-50', text: 'text-blue-500' },
      'blog-title': { bg: isDark ? 'bg-violet-900/30' : 'bg-violet-50', text: 'text-violet-500' },
      'image': { bg: isDark ? 'bg-amber-900/30' : 'bg-amber-50', text: 'text-amber-500' },
      'resume-review': { bg: isDark ? 'bg-cyan-900/30' : 'bg-cyan-50', text: 'text-cyan-500' },
      'bg-remove': { bg: isDark ? 'bg-emerald-900/30' : 'bg-emerald-50', text: 'text-emerald-500' },
      'object-remove': { bg: isDark ? 'bg-rose-900/30' : 'bg-rose-50', text: 'text-rose-500' }
    }
    return colors[type] || { bg: isDark ? 'bg-slate-700' : 'bg-slate-100', text: isDark ? 'text-slate-400' : 'text-slate-500' }
  }

  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  const truncateText = (text, maxLength = 100) => text?.length > maxLength ? text.substring(0, maxLength) + '...' : text || ''

  // Default tools if not passed via context
  const defaultTools = [
    { icon: PenTool, label: 'Write Article', path: '/ai/write-article', description: 'Generate SEO articles', color: 'from-violet-500 to-purple-600' },
    { icon: Type, label: 'Blog Titles', path: '/ai/blog-titles', description: 'Create catchy headlines', color: 'from-blue-500 to-cyan-500' },
    { icon: Image, label: 'Generate Images', path: '/ai/generate-images', description: 'AI image creation', color: 'from-pink-500 to-rose-500' },
    { icon: Scissors, label: 'Remove Background', path: '/ai/remove-background', description: 'Clean backgrounds', color: 'from-amber-500 to-orange-500' },
    { icon: Eraser, label: 'Remove Objects', path: '/ai/remove-object', description: 'Erase unwanted items', color: 'from-emerald-500 to-teal-500' },
    { icon: FileText, label: 'Resume Review', path: '/ai/review-resume', description: 'AI resume feedback', color: 'from-indigo-500 to-blue-600' },
  ]

  const displayTools = tools?.length > 0 ? tools : defaultTools

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section */}
      <div className={`relative overflow-hidden rounded-xl p-8 sm:p-10 ${isDark ? 'bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800' : 'bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 border border-emerald-100'}`}>
        {/* Background Effects */}
        <div className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl ${isDark ? 'bg-gradient-to-br from-emerald-500/30 to-teal-500/30' : 'bg-gradient-to-br from-emerald-200/50 to-teal-200/50'}`} />
        <div className={`absolute -bottom-20 -left-20 w-60 h-60 rounded-full blur-3xl ${isDark ? 'bg-gradient-to-tr from-violet-500/20 to-purple-500/20' : 'bg-gradient-to-tr from-violet-200/40 to-purple-200/40'}`} />
        {isDark && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.3)_100%)]" />}
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${isDark ? 'bg-emerald-500/20 border border-emerald-500/30' : 'bg-emerald-500 border border-emerald-600'}`}>
              <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-white'}`} />
              <span className={`text-xs font-semibold ${isDark ? 'text-emerald-400' : 'text-white'}`}>AI Workspace</span>
            </div>
          </div>
          <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
            {greeting}, {user?.firstName || 'there'}! 
            <span className="inline-block ml-2 animate-bounce">👋</span>
          </h1>
          <p className={`text-base sm:text-lg max-w-xl ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Select a tool below to start creating amazing content with AI
          </p>

          {/* Quick Stats */}
          <div className="flex flex-wrap items-center gap-4 mt-6">
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg backdrop-blur-sm ${isDark ? 'bg-white/5 border border-white/10' : 'bg-white/80 border border-emerald-200 shadow-sm'}`}>
              <Zap className={`w-4 h-4 ${isDark ? 'text-amber-400' : 'text-amber-500'}`} />
              <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-700'}`}>{pagination.total} Creations</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Tools Grid */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            AI Tools
          </h2>
          <Link to="/ai/community" className={`text-sm font-medium flex items-center gap-1 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
            Explore Community
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayTools.map((tool, index) => {
            const Icon = tool.icon
            return (
              <Link
                key={tool.path}
                to={tool.path}
                className={`group relative overflow-hidden rounded-xl p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${
                  isDark 
                    ? 'bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600' 
                    : 'bg-white hover:bg-white border border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Gradient Hover Effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${tool.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                
                <div className="relative">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${tool.color} flex items-center justify-center shadow-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {tool.label}
                  </h3>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {tool.description}
                  </p>

                  <div className={`mt-4 flex items-center gap-2 text-sm font-medium transition-colors ${isDark ? 'text-slate-500 group-hover:text-emerald-400' : 'text-slate-400 group-hover:text-emerald-600'}`}>
                    <span>Get started</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Creations */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Recent Creations
          </h2>
          <div className="flex items-center gap-2">
            <button 
              onClick={refreshCreations}
              disabled={loading}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'} ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Refresh"
            >
              <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <span className={`text-xs px-2 py-1 rounded-full ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>
              {pagination.total} total
            </span>
          </div>
        </div>

        {loading && !hasFetched ? (
          <div className={`rounded-xl border p-12 flex items-center justify-center ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-col items-center gap-3">
              <Loader className={`w-8 h-8 animate-spin ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
              <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading your creations...</span>
            </div>
          </div>
        ) : error ? (
          <div className={`rounded-xl border p-12 text-center ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-red-900/30' : 'bg-red-50'}`}>
              <Clock className="w-7 h-7 text-red-500" />
            </div>
            <h3 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Failed to load</h3>
            <p className={`text-sm mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{error}</p>
            <button onClick={refreshCreations} className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all text-sm font-medium shadow-lg shadow-emerald-500/25 cursor-pointer">
              <RefreshCcw className="w-4 h-4" />
              Try again
            </button>
          </div>
        ) : creations.length === 0 ? (
          <div className={`rounded-xl border p-12 text-center ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
              <Star className={`w-7 h-7 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
            </div>
            <h3 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>No creations yet</h3>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Start using the AI tools above to create amazing content!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {creations.map((creation) => {
              const Icon = getTypeIcon(creation.type)
              const typeColor = getTypeColor(creation.type)
              const isExpanded = expandedId === creation.id

              return (
                <div key={creation.id} className={`rounded-xl border overflow-hidden transition-all duration-300 ${isDark ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                  <button onClick={() => toggleExpand(creation.id)} className={`w-full flex items-center gap-4 p-4 text-left transition-colors cursor-pointer`}>
                    <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${typeColor.bg}`}>
                      <Icon className={`w-5 h-5 ${typeColor.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeColor.bg} ${typeColor.text}`}>
                          {getTypeLabel(creation.type)}
                        </span>
                        <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                          {formatDate(creation.created_at)}
                        </span>
                      </div>
                      <p className={`text-sm truncate ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        {truncateText(creation.prompt, 80)}
                      </p>
                    </div>
                    <ChevronDown className={`w-5 h-5 transition-transform duration-200 flex-shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'} ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>

                  {isExpanded && (
                    <div className={`px-4 pb-4 pt-0 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                      <div className="pt-4 space-y-4">
                        <div>
                          <h4 className={`text-xs font-semibold uppercase tracking-wide mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Prompt</h4>
                          <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{creation.prompt}</p>
                        </div>
                        <div>
                          <h4 className={`text-xs font-semibold uppercase tracking-wide mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Result</h4>
                          {creation.type === 'image' || creation.type === 'bg-remove' || creation.type === 'object-remove' ? (
                            <img src={creation.content} alt="Generated" className="max-w-full h-auto rounded-lg max-h-64 object-contain" />
                          ) : (
                            <div className={`text-sm rounded-lg p-4 max-h-64 overflow-y-auto ${isDark ? 'bg-slate-900 text-slate-300' : 'bg-slate-50 text-slate-700'}`}>
                              <pre className="whitespace-pre-wrap font-sans">{creation.content}</pre>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className={`flex items-center justify-between pt-4 mt-2 border-t ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                <button
                  onClick={goToPrevPage}
                  disabled={!pagination.hasPrev || loading}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all font-medium text-sm ${
                    pagination.hasPrev && !loading
                      ? isDark 
                        ? 'bg-slate-700 hover:bg-slate-600 text-white cursor-pointer' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer'
                      : isDark
                        ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                  }`}
                >
                  {loading && pagination.hasPrev ? (
                    <Loader className="w-4 h-4 animate-spin" />
                  ) : (
                    <ChevronLeft className="w-4 h-4" />
                  )}
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Page {pagination.page}
                  </span>
                  <span className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    of {pagination.totalPages}
                  </span>
                </div>

                <button
                  onClick={goToNextPage}
                  disabled={!pagination.hasMore || loading}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all font-medium text-sm ${
                    pagination.hasMore && !loading
                      ? isDark 
                        ? 'bg-slate-700 hover:bg-slate-600 text-white cursor-pointer' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer'
                      : isDark
                        ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                  }`}
                >
                  Next
                  {loading && pagination.hasMore ? (
                    <Loader className="w-4 h-4 animate-spin" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            )}
            <p className={`text-center text-sm mt-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Showing {((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} creations
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
