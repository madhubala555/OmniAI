import React from 'react'
import { Link } from 'react-router-dom'
import { useUser, useClerk } from '@clerk/clerk-react'
import { 
  Menu, 
  X, 
  ChevronDown,
  LogOut,
  Settings,
  LayoutDashboard,
  Moon,
  Sun
} from 'lucide-react'
import logo from '../assets/logo.png'
import { useState, useEffect } from 'react'
import { useTheme } from '../context/ThemeContext'
import Hero from '../components/Hero'
import Aitools from '../components/Aitools'
import Testimonial from '../components/Testimonial'
import Plan from '../components/Plan'
import Footer from '../components/Footer'

// Landing page navbar (different from dashboard navbar)
const LandingNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, isSignedIn } = useUser()
  const { signOut } = useClerk()
  const { isDark, toggleTheme } = useTheme()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileDropdownOpen && !e.target.closest('.profile-dropdown')) {
        setProfileDropdownOpen(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [profileDropdownOpen])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? isDark 
          ? 'bg-slate-900/95 backdrop-blur-md shadow-sm border-b border-slate-800' 
          : 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100'
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <img src={logo} alt="OmniAI" className="h-9 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              <a href="#features" className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                Features
              </a>
              <a href="#pricing" className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                Pricing
              </a>
              <a href="#testimonials" className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                Testimonials
              </a>
            </div>
          </div>
          
          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {isSignedIn ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/ai"
                  className={`hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'}`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                
                {/* Profile Dropdown */}
                <div className="relative profile-dropdown">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setProfileDropdownOpen(!profileDropdownOpen)
                    }}
                    className={`flex items-center gap-2 p-1.5 rounded-lg transition-colors cursor-pointer ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}
                  >
                    <img
                      src={user?.imageUrl}
                      alt="Profile"
                      className="w-8 h-8 rounded-full ring-2 ring-white shadow-sm"
                    />
                    <ChevronDown className={`w-4 h-4 transition-transform ${isDark ? 'text-slate-400' : 'text-slate-500'} ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {profileDropdownOpen && (
                    <div className={`absolute right-0 mt-2 w-56 rounded-xl shadow-lg border py-1 animate-scale-in origin-top-right ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                      <div className={`px-4 py-3 border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                        <p className={`text-sm font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {user?.fullName || user?.firstName || 'User'}
                        </p>
                        <p className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {user?.primaryEmailAddress?.emailAddress}
                        </p>
                      </div>
                      
                      <div className="py-1">
                        <Link
                          to="/ai"
                          className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${isDark ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-50'}`}
                          onClick={() => setProfileDropdownOpen(false)}
                        >
                          <LayoutDashboard className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                          Dashboard
                        </Link>
                        <Link
                          to="/ai/settings"
                          className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${isDark ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-50'}`}
                          onClick={() => setProfileDropdownOpen(false)}
                        >
                          <Settings className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                          Settings
                        </Link>
                      </div>
                      
                      <div className={`border-t py-1 ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                        <button
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors w-full text-left cursor-pointer"
                          onClick={() => {
                            signOut()
                            setProfileDropdownOpen(false)
                          }}
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/sign-in"
                  className={`hidden sm:block px-4 py-2 text-sm font-medium transition-colors ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'}`}
                >
                  Sign In
                </Link>
                <Link
                  to="/sign-up"
                  className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg hover:from-emerald-700 hover:to-teal-700 shadow-sm hover:shadow-md transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
            
            {/* Mobile menu button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded-lg transition-colors cursor-pointer ${isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className={`md:hidden border-t animate-slide-down ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="px-4 py-4 space-y-3">
            <a href="#features" className={`block py-2 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Features</a>
            <a href="#pricing" className={`block py-2 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Pricing</a>
            <a href="#testimonials" className={`block py-2 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Testimonials</a>
            {!isSignedIn && (
              <div className={`pt-3 border-t space-y-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                <Link to="/sign-in" className={`block py-2 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Sign In</Link>
                <Link to="/sign-up" className="block w-full text-center py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

const Home = () => {
  const { isDark } = useTheme()
  
  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <LandingNavbar />
      <main>
        <Hero />
        <Aitools />
        <Testimonial />
        <Plan />
      </main>
      <Footer />
    </div>
  )
}

export default Home
