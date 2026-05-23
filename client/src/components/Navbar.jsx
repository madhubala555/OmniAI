import React, { useState, useEffect } from 'react';
import { useUser, useClerk } from "@clerk/clerk-react";
import { Link, useLocation } from "react-router-dom";
import { 
  Menu,
  X,
  User,
  Settings,
  LogOut,
  ChevronDown,
  LayoutDashboard
} from 'lucide-react';
import logo from '../assets/logo.png';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileDropdownOpen && !e.target.closest('.profile-dropdown')) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [profileDropdownOpen]);
  
  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100' 
        : isLandingPage 
          ? 'bg-transparent' 
          : 'bg-white border-b border-slate-100'
    }`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <img src={logo} alt="OmniAI" className="h-8 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {isLandingPage && (
              <div className="flex items-center gap-5">
                <a href="#features" className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors">
                  Features
                </a>
                <a href="#pricing" className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors">
                  Pricing
                </a>
                <a href="#testimonials" className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors">
                  Testimonials
                </a>
              </div>
            )}
            </div>
          
          {/* Right side */}
          <div className="flex items-center gap-2">
            {isSignedIn ? (
              <div className="flex items-center gap-2">
                {isLandingPage && (
                  <Link
                    to="/ai"
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    Dashboard
                  </Link>
                )}
                
                {/* Profile Dropdown */}
                <div className="relative profile-dropdown">
                <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setProfileDropdownOpen(!profileDropdownOpen);
                    }}
                    className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-slate-100 transition-colors"
                >
                    <img
                      src={user?.imageUrl}
                      alt="Profile"
                      className="w-6 h-6 rounded-full ring-2 ring-white shadow-sm"
                    />
                    <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 animate-scale-in origin-top-right">
                      <div className="px-3 py-2 border-b border-slate-100">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {user?.fullName || user?.firstName || 'User'}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {user?.primaryEmailAddress?.emailAddress}
                        </p>
                    </div>
                    
                      <div className="py-1">
                      <Link
                          to="/ai"
                          className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                          <LayoutDashboard className="w-3.5 h-3.5 text-slate-400" />
                        Dashboard
                      </Link>
                        <Link
                          to="/ai/settings"
                          className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                          onClick={() => setProfileDropdownOpen(false)}
                      >
                          <Settings className="w-3.5 h-3.5 text-slate-400" />
                          Settings
                        </Link>
                      </div>
                      
                      <div className="border-t border-slate-100 py-1">
                      <button
                          className="flex items-center gap-2 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                        onClick={() => {
                          signOut();
                          setProfileDropdownOpen(false);
                        }}
                      >
                          <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/sign-in"
                  className="hidden sm:block px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/sign-up"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg hover:from-emerald-700 hover:to-teal-700 shadow-sm hover:shadow-md transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
            
            {/* Mobile menu button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 animate-slide-down">
          <div className="px-4 py-3 space-y-2">
            {isLandingPage && (
              <>
                <a href="#features" className="block py-1.5 text-xs font-medium text-slate-600">Features</a>
                <a href="#pricing" className="block py-1.5 text-xs font-medium text-slate-600">Pricing</a>
                <a href="#testimonials" className="block py-1.5 text-xs font-medium text-slate-600">Testimonials</a>
              </>
            )}
            {!isSignedIn && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <Link to="/sign-in" className="block py-1.5 text-xs font-medium text-slate-700">Sign In</Link>
                <Link to="/sign-up" className="block w-full text-center py-2 text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
