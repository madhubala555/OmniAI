import React from 'react'
import { useUser, useClerk } from '@clerk/clerk-react'
import { useTheme } from '../context/ThemeContext'
import { 
  User, 
  Mail, 
  Shield, 
  Bell, 
  Moon, 
  Sun,
  LogOut,
  ExternalLink,
  Loader
} from 'lucide-react'

const Settings = () => {
  const { user, isLoaded } = useUser()
  const { signOut, openUserProfile } = useClerk()
  const { isDark, toggleTheme } = useTheme()

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className={`w-8 h-8 animate-spin ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Settings
        </h1>
        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Manage your account settings and preferences
        </p>
      </div>

      {/* Profile Section */}
      <div className={`rounded-xl border p-6 ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h2 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Profile
        </h2>
        
        <div className="flex items-center gap-4 mb-6">
          <img 
            src={user?.imageUrl} 
            alt="Profile" 
            className="w-16 h-16 rounded-full ring-2 ring-emerald-500/20"
          />
          <div>
            <h3 className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {user?.fullName || user?.firstName || 'User'}
            </h3>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              {user?.primaryEmailAddress?.emailAddress}
            </p>
          </div>
        </div>

        <button
          onClick={() => openUserProfile()}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            isDark 
              ? 'bg-slate-700 hover:bg-slate-600 text-white' 
              : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
          }`}
        >
          <User className="w-4 h-4" />
          Manage Profile
          <ExternalLink className="w-3.5 h-3.5 ml-1 opacity-50" />
        </button>
      </div>

      {/* Preferences Section */}
      <div className={`rounded-xl border p-6 ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h2 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Preferences
        </h2>

        <div className="space-y-4">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isDark ? (
                <Moon className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
              ) : (
                <Sun className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
              )}
              <div>
                <p className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Dark Mode
                </p>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Toggle between light and dark theme
                </p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                isDark ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                isDark ? 'left-6' : 'left-1'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Account Section */}
      <div className={`rounded-xl border p-6 ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h2 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Account
        </h2>

        <div className="space-y-3">
          <div className={`flex items-center gap-3 p-3 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
            <Mail className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
            <div>
              <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Email
              </p>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {user?.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          </div>

          <div className={`flex items-center gap-3 p-3 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
            <Shield className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
            <div>
              <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Account Status
              </p>
              <p className={`text-sm ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                Active
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sign Out Section */}
      <div className={`rounded-xl border p-6 ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h2 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Session
        </h2>

        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  )
}

export default Settings

