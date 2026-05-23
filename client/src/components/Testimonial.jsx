import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Star } from 'lucide-react';

const Testimonial = () => {
  const { isDark } = useTheme();

  const features = [
    {
      title: 'AI Article Writer',
      description: 'Generate high-quality, SEO-optimized articles in seconds. Perfect for blog posts, marketing copy, and more.',
      icon: '✍️'
    },
    {
      title: 'Image Generation',
      description: 'Create stunning visuals from text descriptions. Turn your ideas into professional images instantly.',
      icon: '🎨'
    },
    {
      title: 'Smart Tools',
      description: 'Remove backgrounds, edit objects, and review resumes with advanced AI-powered tools.',
      icon: '⚡'
    }
  ];

  return (
    <section id="testimonials" className={`py-16 ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border mb-3 ${isDark ? 'bg-amber-900/30 border-amber-700' : 'bg-amber-50 border-amber-200'}`}>
            <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
            <span className={`text-xs font-semibold ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>Customer Stories</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            What Users Say
          </h2>
          <p className={`text-sm max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Discover the powerful AI tools that help you create amazing content faster.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className={`rounded-xl p-5 border transition-all duration-300 hover:shadow-lg ${isDark ? 'bg-slate-900 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300'}`}
            >
              {/* Icon */}
              <div className="text-3xl mb-4">{feature.icon}</div>
              
              {/* Content */}
              <h3 className={`text-base font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {feature.title}
              </h3>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Testimonial;
