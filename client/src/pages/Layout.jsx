import React, { useState, useEffect, useRef } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useUser, useClerk } from "@clerk/clerk-react";
import { useTheme } from "../context/ThemeContext";
import { 
  Home, 
  PenTool, 
  Type, 
  Image, 
  Scissors, 
  Eraser, 
  FileText, 
  Users,
  ChevronDown,
  Settings,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  ArrowLeft,
  Grid3X3,
  Zap,
  Command
} from 'lucide-react';
import logo from '../assets/logo.png';

const Layout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isSignedIn, isLoaded } = useUser();
  const { signOut } = useClerk();
  const { isDark, toggleTheme } = useTheme();
  const profileRef = useRef(null);
  const commandRef = useRef(null);

  const tools = [
    { icon: PenTool, label: 'Write Article', path: '/ai/write-article', description: 'Generate SEO articles', color: 'from-violet-500 to-purple-600' },
    { icon: Type, label: 'Blog Titles', path: '/ai/blog-titles', description: 'Create catchy headlines', color: 'from-blue-500 to-cyan-500' },
    { icon: Image, label: 'Generate Images', path: '/ai/generate-images', description: 'AI image creation', color: 'from-pink-500 to-rose-500' },
    { icon: Scissors, label: 'Remove Background', path: '/ai/remove-background', description: 'Clean backgrounds', color: 'from-amber-500 to-orange-500' },
    { icon: Eraser, label: 'Remove Objects', path: '/ai/remove-object', description: 'Erase unwanted items', color: 'from-emerald-500 to-teal-500' },
    { icon: FileText, label: 'Resume Review', path: '/ai/review-resume', description: 'AI resume feedback', color: 'from-indigo-500 to-blue-600' },
  ];

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/ai' },
    { icon: Users, label: 'Community', path: '/ai/community' },
  ];

  // Keyboard shortcut for command palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (commandRef.current && !commandRef.current.contains(e.target)) {
        setCommandOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on route change
  useEffect(() => {
    setProfileOpen(false);
    setCommandOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isActive = (path) => {
    if (path === '/ai') return location.pathname === '/ai' || location.pathname === '/ai/';
    return location.pathname === path;
  };

  const isDashboard = location.pathname === '/ai' || location.pathname === '/ai/';
  const currentTool = tools.find(t => t.path === location.pathname);

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      {/* Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 ${isDark ? 'bg-emerald-500' : 'bg-emerald-300'}`} />
        <div className={`absolute bottom-0 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 ${isDark ? 'bg-violet-500' : 'bg-violet-300'}`} />
      </div>

      {/* Command Palette Overlay */}
      {commandOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setCommandOpen(false)} />
          <div 
            ref={commandRef}
            className={`relative w-full max-w-2xl rounded-2xl shadow-2xl border overflow-hidden animate-scale-in ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
            }`}
          >
            <div className={`flex items-center gap-3 px-5 py-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
              <Command className={`w-5 h-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Quick navigation...</span>
              <kbd className={`ml-auto text-xs px-2 py-1 rounded ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>ESC</kbd>
            </div>
            <div className="p-5">
              {/* AI Tools Section */}
              <div className={`text-xs font-medium uppercase tracking-wide mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                AI Tools
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              {tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.path}
                    onClick={() => { navigate(tool.path); setCommandOpen(false); }}
                      className={`flex flex-col items-center gap-3 p-4 rounded-xl transition-all cursor-pointer ${
                        isDark 
                          ? 'bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600' 
                          : 'bg-slate-50 hover:bg-slate-100 border border-slate-200/50 hover:border-slate-300'
                    }`}
                  >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center shadow-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                    </div>
                      <div className="text-center">
                      <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {tool.label}
                      </div>
                        <div className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{tool.description}</div>
                    </div>
                  </button>
                );
              })}
              </div>
              
              {/* Navigation Section */}
              <div className={`text-xs font-medium uppercase tracking-wide mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Navigation
              </div>
              <div className="grid grid-cols-2 gap-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    onClick={() => { navigate(item.path); setCommandOpen(false); }}
                      className={`flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                        isDark 
                          ? 'bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600' 
                          : 'bg-slate-50 hover:bg-slate-100 border border-slate-200/50 hover:border-slate-300'
                    }`}
                  >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                        <Icon className={`w-5 h-5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`} />
                    </div>
                    <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.label}</span>
                  </button>
                );
              })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className={`fixed inset-y-0 right-0 w-full max-w-sm ${isDark ? 'bg-slate-900' : 'bg-white'} shadow-xl`}>
            <div className={`flex items-center justify-between h-16 px-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Menu</span>
              <button onClick={() => setMobileMenuOpen(false)} className={`p-2 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                      isActive(item.path)
                        ? isDark ? 'bg-emerald-900/30 text-emerald-400' : 'bg-emerald-50 text-emerald-700'
                        : isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
              <div className={`pt-4 mt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                <p className={`text-xs font-medium uppercase tracking-wide mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>AI Tools</p>
                <div className="grid grid-cols-2 gap-2">
                  {tools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={tool.path}
                        to={tool.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-lg transition-all ${
                          isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-50 hover:bg-slate-100'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tool.color} flex items-center justify-center`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className={`text-xs font-medium text-center ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{tool.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-40 h-16 ${isDark ? 'bg-slate-950/80' : 'bg-white/80'} backdrop-blur-xl border-b ${isDark ? 'border-slate-800/50' : 'border-slate-200/50'}`}>
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5 group">
              <img src={logo} alt="OmniAI" className="h-9 w-auto" />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1 ml-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive(item.path)
                        ? isDark ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-900'
                        : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Command Palette Trigger */}
            <button
              onClick={() => setCommandOpen(true)}
              className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                isDark 
                  ? 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300' 
                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-600'
              }`}
            >
              <Grid3X3 className="w-4 h-4" />
              <span className="text-sm">Tools</span>
              <kbd className={`text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>⌘K</kbd>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-lg transition-colors cursor-pointer ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}`}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>


            {/* Profile */}
            {!isLoaded ? (
              <div className={`w-9 h-9 rounded-full animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />
            ) : !isSignedIn ? (
              <Link
                to="/sign-in"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg shadow-emerald-500/25"
              >
                Sign in
              </Link>
            ) : (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className={`flex items-center gap-2 p-1 pr-2 rounded-full transition-colors cursor-pointer ${
                    isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                  }`}
                >
                  <img src={user?.imageUrl} alt="" className="w-8 h-8 rounded-full ring-2 ring-white/20" />
                  <ChevronDown className={`w-4 h-4 transition-transform ${profileOpen ? 'rotate-180' : ''} ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
                </button>
                
                {profileOpen && (
                  <div className={`absolute right-0 top-full mt-2 w-56 rounded-lg shadow-xl border py-2 animate-scale-in origin-top-right ${
                    isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                  }`}>
                    <div className={`px-4 py-3 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                      <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{user?.fullName}</p>
                      <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{user?.primaryEmailAddress?.emailAddress}</p>
                    </div>
                    <Link to="/ai/settings" className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${isDark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-50'}`}>
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                    <button onClick={() => signOut()} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 cursor-pointer">
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className={`lg:hidden p-2.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}`}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative pt-16 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {/* Back Navigation for Tool Pages */}
          {!isDashboard && currentTool && (
            <div className="mb-6">
              <Link
                to="/ai"
                className={`inline-flex items-center gap-2 text-sm font-medium transition-colors ${
                  isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Link>
            </div>
          )}
          
          <Outlet context={{ tools }} />
        </div>
      </main>
    </div>
  );
};

export default Layout;
