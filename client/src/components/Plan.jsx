import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { useTheme } from '../context/ThemeContext';
import { Check, Sparkles, Loader } from 'lucide-react';

const Plan = () => {
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const { isDark } = useTheme();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleGetStarted = () => {
    setIsNavigating(true);
    setTimeout(() => {
      // If already signed in, go directly to dashboard
      navigate(isSignedIn ? '/ai' : '/sign-up');
    }, 100);
  };

  const features = [
    'Unlimited AI generations',
    'Article writing',
    'Blog title generation',
    'HD image generation',
    'Background removal',
    'Object removal',
    'Resume review',
    'Community access',
    'All future features',
  ];

  return (
    <section id="pricing" className={`py-16 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border mb-3 ${isDark ? 'bg-emerald-900/30 border-emerald-700' : 'bg-emerald-50 border-emerald-200'}`}>
            <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
            <span className={`text-xs font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>100% Free</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            All Features, Zero Cost
          </h2>
          <p className={`text-sm max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Every tool and feature is completely free for all users. No subscriptions, no hidden fees.
          </p>
        </div>

        {/* Single Free Card */}
        <div className={`relative rounded-xl p-8 transition-all duration-300 ${
          isDark
            ? 'bg-slate-800 border-2 border-emerald-500/50'
            : 'bg-white border-2 border-emerald-500/50 shadow-lg'
        }`}>
          {/* Free Badge */}
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <div className="flex items-center gap-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-1 rounded-full text-xs font-semibold shadow-lg">
              <Sparkles className="w-3 h-3" />
              Free Forever
            </div>
          </div>

          {/* Plan Header */}
          <div className="text-center mb-6">
            <div className="flex items-baseline justify-center gap-1 mb-2">
              <span className={`text-5xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                $0
              </span>
              <span className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                /forever
              </span>
            </div>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Full access to all AI tools and features
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2.5">
                <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                  isDark ? 'bg-emerald-900/50' : 'bg-emerald-100'
                }`}>
                  <Check className="w-3 h-3 text-emerald-500" />
                </div>
                <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {feature}
                </span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={handleGetStarted}
            disabled={isNavigating}
            className="w-full py-3 rounded-lg text-sm font-semibold transition-all duration-300 bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg hover:shadow-xl disabled:opacity-80 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {isNavigating ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Loading...
              </>
            ) : (
              'Get Started Free'
            )}
          </button>
        </div>
      </div>
    </section>
  );
};

export default Plan;
