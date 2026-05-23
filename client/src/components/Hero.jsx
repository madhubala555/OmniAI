import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { useTheme } from '../context/ThemeContext';
import { 
  ArrowRight, 
  Sparkles, 
  Check,
  Play,
  Shield,
  Clock,
  Loader
} from 'lucide-react';

const Hero = () => {
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const { isDark } = useTheme();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleGetStarted = () => {
    setIsNavigating(true);
    // Small delay to ensure loading state is visible before navigation
    setTimeout(() => {
      // If already signed in, go directly to dashboard
      navigate(isSignedIn ? '/ai' : '/sign-up');
    }, 100);
  };


  return (
    <>
      {/* Full-page loading overlay for smooth navigation */}
      {isNavigating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/95 backdrop-blur-sm transition-opacity duration-300">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-2 border-emerald-500/30 border-t-emerald-500 animate-spin" />
              <Sparkles className="absolute inset-0 m-auto w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-sm text-slate-300 font-medium">Preparing your experience...</p>
          </div>
        </div>
      )}
      
      <section className={`relative pt-32 pb-14 overflow-hidden ${isDark ? 'bg-slate-900' : ''}`}>
      {/* Background */}
      <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800' : 'bg-gradient-to-b from-slate-50 via-white to-emerald-50/30'}`} />
      <div className={`absolute inset-0 ${isDark ? 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-transparent to-transparent' : 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-100/40 via-transparent to-transparent'}`} />
      
      {/* Grid pattern */}
      <div className={`absolute inset-0 ${isDark ? 'bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)]' : 'bg-[linear-gradient(to_right,#8881_1px,transparent_1px),linear_gradient(to_bottom,#8881_1px,transparent_1px)]'} bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]`} />
      
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          {/* Badge */}
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border mb-5 animate-fade-in ${isDark ? 'bg-emerald-900/30 border-emerald-700' : 'bg-emerald-50 border-emerald-200'}`}>
            <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
            <span className={`text-xs font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              AI-Powered Content Creation
            </span>
          </div>
          
          {/* Heading */}
          <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-bold mb-5 leading-[1.15] tracking-tight animate-slide-up ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Create Stunning Content
            <br />
            <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
              with AI Power
            </span>
          </h1>
          
          {/* Description */}
          <p className={`text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed animate-slide-up ${isDark ? 'text-slate-400' : 'text-slate-600'}`} style={{animationDelay: '100ms'}}>
            Transform your ideas into professional articles, stunning images, and polished content in seconds. 
            No design skills required.
          </p>
          
          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-10 animate-slide-up" style={{animationDelay: '200ms'}}>
            <button 
              onClick={handleGetStarted}
              disabled={isNavigating}
              className="cursor-pointer group flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 transition-all hover:-translate-y-0.5 border border-emerald-400/30 disabled:opacity-80 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {isNavigating ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  Start Creating Free
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
            
            <button 
              onClick={() => navigate('/ai/community')}
              className={`cursor-pointer group flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg border shadow-sm hover:shadow-md transition-all ${isDark ? 'text-slate-300 bg-slate-800 border-slate-700 hover:bg-slate-700' : 'text-slate-700 bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
            >
              <Play className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
              View Examples
            </button>
          </div>

          {/* Creator credit */}
          <p className={`text-xs mb-6 animate-fade-in ${isDark ? 'text-slate-500' : 'text-slate-400'}`} style={{animationDelay: '250ms'}}>
            Created by <span className="font-medium text-emerald-500">Vishwajeet Singh</span>
          </p>

          {/* Trust badges */}
          <div className={`flex flex-wrap items-center justify-center gap-4 text-xs animate-fade-in ${isDark ? 'text-slate-400' : 'text-slate-500'}`} style={{animationDelay: '300ms'}}>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>Enterprise-grade security</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-500" />
              <span>Setup in 30 seconds</span>
            </div>
          </div>
        </div>


      </div>
    </section>
    </>
  );
};

export default Hero;
