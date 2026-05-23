import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Home, 
  PenTool, 
  Heading, 
  Image, 
  Scissors, 
  Eraser, 
  FileText, 
  Users,
  Sparkles,
  ChevronDown,
  Settings,
  HelpCircle
} from 'lucide-react'

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation()
  const [expandedSection, setExpandedSection] = useState(null)

  const menuItems = [
    { 
      icon: Home, 
      label: 'Dashboard', 
      path: '/ai',
      description: 'Overview and recent activity'
    },
    { 
      icon: PenTool, 
      label: 'Write Article', 
      path: '/ai/write-article',
      description: 'AI-powered content creation'
    },
    { 
      icon: Heading, 
      label: 'Blog Titles', 
      path: '/ai/blog-titles',
      description: 'Generate catchy titles'
    },
    { 
      icon: Image, 
      label: 'Generate Images', 
      path: '/ai/generate-images',
      description: 'Create AI images'
    },
    { 
      icon: Scissors, 
      label: 'Remove Background', 
      path: '/ai/remove-background',
      description: 'Background removal tool'
    },
    { 
      icon: Eraser, 
      label: 'Remove Objects', 
      path: '/ai/remove-object',
      description: 'Object removal tool'
    },
    { 
      icon: FileText, 
      label: 'Resume Review', 
      path: '/ai/review-resume',
      description: 'Professional resume analysis'
    },
    { 
      icon: Users, 
      label: 'Community', 
      path: '/ai/community',
      description: 'Share and discover'
    },
  ]

  const bottomMenuItems = [
    { 
      icon: Settings, 
      label: 'Settings', 
      path: '/ai/settings',
      description: 'Preferences and account'
    },
    { 
      icon: HelpCircle, 
      label: 'Help & Support', 
      path: '/ai/help',
      description: 'Get help and documentation'
    },
  ]

  const isActive = (path) => {
    if (path === '/ai') {
      return location.pathname === '/ai' || location.pathname === '/ai/'
    }
    return location.pathname === path
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50 rounded-r-2xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">OmniAI</h1>
                <p className="text-xs text-gray-500">AI Assistant Platform</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronDown className="w-5 h-5 text-gray-600 rotate-180" />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto py-6">
            <div className="px-6 mb-8">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
                Main Menu
              </h2>
              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.path)
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`
                        group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
                        ${active 
                          ? 'bg-blue-50 text-blue-700 shadow-sm' 
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }
                      `}
                    >
                      <div className={`
                        p-2 rounded-lg transition-colors
                        ${active 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'text-gray-400 group-hover:text-gray-600'
                        }
                      `}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{item.label}</div>
                        <div className="text-xs text-gray-500 truncate">{item.description}</div>
                      </div>
                      {active && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full" />
                      )}
                    </Link>
                  )
                })}
              </nav>
            </div>

            <div className="px-6">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
                Support
              </h2>
              <nav className="space-y-1">
                {bottomMenuItems.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.path)
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`
                        group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
                        ${active 
                          ? 'bg-gray-100 text-gray-900' 
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }
                      `}
                    >
                      <div className={`
                        p-2 rounded-lg transition-colors
                        ${active 
                          ? 'bg-gray-200 text-gray-700' 
                          : 'text-gray-400 group-hover:text-gray-600'
                        }
                      `}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{item.label}</div>
                        <div className="text-xs text-gray-500 truncate">{item.description}</div>
                      </div>
                    </Link>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-semibold text-gray-900">Pro Features</span>
              </div>
              <p className="text-xs text-gray-600 mb-3">
                Unlock advanced AI tools and higher limits
              </p>
              <button className="w-full bg-blue-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors">
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar
