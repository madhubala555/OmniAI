import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { 
  ArrowRight, 
  PenTool, 
  Type, 
  Image, 
  Scissors, 
  Eraser, 
  FileText,
  Sparkles
} from 'lucide-react';

const Aitools = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const tools = [
    {
      icon: PenTool,
      title: 'Article Writer',
      description: 'Generate comprehensive, SEO-optimized articles on any topic with natural language AI.',
      path: '/ai/write-article',
      color: 'bg-blue-500',
      lightColor: 'bg-blue-50',
      darkColor: 'bg-blue-900/30',
      textColor: 'text-blue-500'
    },
    {
      icon: Type,
      title: 'Blog Titles',
      description: 'Create attention-grabbing headlines that drive clicks and engagement.',
      path: '/ai/blog-titles',
      color: 'bg-violet-500',
      lightColor: 'bg-violet-50',
      darkColor: 'bg-violet-900/30',
      textColor: 'text-violet-500'
    },
    {
      icon: Image,
      title: 'Image Generator',
      description: 'Transform text descriptions into stunning, high-quality images instantly.',
      path: '/ai/generate-images',
      color: 'bg-amber-500',
      lightColor: 'bg-amber-50',
      darkColor: 'bg-amber-900/30',
      textColor: 'text-amber-500'
    },
    {
      icon: Scissors,
      title: 'Background Remover',
      description: 'Remove image backgrounds with precision using advanced AI segmentation.',
      path: '/ai/remove-background',
      color: 'bg-emerald-500',
      lightColor: 'bg-emerald-50',
      darkColor: 'bg-emerald-900/30',
      textColor: 'text-emerald-500'
    },
    {
      icon: Eraser,
      title: 'Object Remover',
      description: 'Seamlessly erase unwanted objects from photos while preserving quality.',
      path: '/ai/remove-object',
      color: 'bg-rose-500',
      lightColor: 'bg-rose-50',
      darkColor: 'bg-rose-900/30',
      textColor: 'text-rose-500'
    },
    {
      icon: FileText,
      title: 'Resume Review',
      description: 'Get expert AI feedback on your resume with actionable improvement tips.',
      path: '/ai/review-resume',
      color: 'bg-cyan-500',
      lightColor: 'bg-cyan-50',
      darkColor: 'bg-cyan-900/30',
      textColor: 'text-cyan-500'
    }
  ];

  return (
    <section id="features" className={`py-16 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border mb-3 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
            <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
            <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Powerful Features</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Everything You Need to Create
          </h2>
          <p className={`text-sm max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            A complete suite of AI-powered tools designed for modern content creators and professionals.
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <div
                key={index}
                onClick={() => navigate(tool.path)}
                className={`group relative rounded-xl p-5 border cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${isDark ? 'bg-slate-800 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300'}`}
              >
                {/* Icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 ${isDark ? tool.darkColor : tool.lightColor}`}>
                  <Icon className={`w-5 h-5 ${tool.textColor}`} />
                </div>
                
                {/* Content */}
                <h3 className={`text-base font-semibold mb-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {tool.title}
                </h3>
                <p className={`text-xs leading-relaxed mb-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {tool.description}
                </p>
                
                {/* Link */}
                <div className="flex items-center text-xs font-medium text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  Try it now
                  <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <button
            onClick={() => navigate('/ai')}
            className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg shadow-lg transition-all hover:-translate-y-0.5 ${isDark ? 'bg-white text-slate-900 hover:bg-slate-100' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
          >
            Explore All Tools
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Aitools;
