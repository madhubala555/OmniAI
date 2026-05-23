import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter, RouterProvider, Link } from 'react-router-dom'
import { ClerkProvider, SignIn, SignUp } from '@clerk/clerk-react'
import { ThemeProvider } from './context/ThemeContext'
import { CreationsProvider } from './context/CreationsContext'
import Home from './pages/Home'
import Layout from './pages/Layout'
import Dashboard from './pages/Dashboard'
import WriteArticle from './pages/WriteArticle'
import BlogTitles from './pages/BlogTitles'
import GenerateImages from './pages/GenerateImages'
import RemoveBackground from './pages/RemoveBackground'
import RemoveObject from './pages/RemoveObject'
import ReviewResume from './pages/ReviewResume'
import Community from './pages/Community'
import Settings from './pages/Settings'
import { Sparkles, ArrowRight, ArrowLeft } from 'lucide-react'
import { Toaster } from 'react-hot-toast'

const devKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const prodKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY_PROD || devKey;
const PUBLISHABLE_KEY = import.meta.env.PROD ? prodKey : devKey;

if (!PUBLISHABLE_KEY) {
  console.warn('Missing Clerk publishable key (.env VITE_CLERK_PUBLISHABLE_KEY[_PROD]) - Clerk auth will not work');
}

if (import.meta.env.PROD && PUBLISHABLE_KEY?.startsWith('pk_test_')) {
  console.warn('Clerk is using a development publishable key in production. Set VITE_CLERK_PUBLISHABLE_KEY_PROD to your production key.');
}

// Auth page wrapper component - keeps Clerk's default styling, only fixes containment
const AuthPage = ({ type }) => {
  const isSignIn = type === 'sign-in'
  
  return (
    <div className="min-h-screen bg-slate-800 flex items-center justify-center p-4 overflow-x-hidden">
      <div className="w-full max-w-md">
        {/* Back Link */}
        <Link 
          to="/" 
          className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-300 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>
        
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-1">
            {isSignIn ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-slate-400">
            {isSignIn 
              ? 'Sign in to your account to continue' 
              : 'Get started with OmniAI for free'}
          </p>
        </div>

        {/* Clerk Form Container - contains overflow */}
        <div className="clerk-container w-full max-w-md overflow-hidden">
          {isSignIn ? (
            <SignIn 
              path="/sign-in"
              routing="path"
              signUpUrl="/sign-up"
              redirectUrl="/ai"
            />
          ) : (
            <SignUp 
              path="/sign-up"
              routing="path"
              signInUrl="/sign-in"
              redirectUrl="/ai"
            />
          )}
        </div>
      </div>
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/sign-in/*',
    element: <AuthPage type="sign-in" />
  },
  {
    path: '/sign-up/*',
    element: <AuthPage type="sign-up" />
  },
  {
    path: 'ai',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Dashboard />
      },
      {
        path: 'write-article',
        element: <WriteArticle />
      },
      {
        path: 'blog-titles',
        element: <BlogTitles />
      },
      {
        path: 'generate-images',
        element: <GenerateImages />
      },
      {
        path: 'remove-background',
        element: <RemoveBackground />
      },
      {
        path: 'remove-object',
        element: <RemoveObject />
      },
      {
        path: 'review-resume',
        element: <ReviewResume />
      },
      {
        path: 'community',
        element: <Community />
      },
      {
        path: 'settings',
        element: <Settings />
      }
    ]
  }
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  }
})

const AppWrapper = () => (
  <ThemeProvider>
    <CreationsProvider>
    <Toaster 
      position='top-center'
      containerStyle={{
        top: 20,
        zIndex: 9999,
      }}
      toastOptions={{
        duration: 3000,
        style: {
          background: '#1e293b',
          color: '#f1f5f9',
          borderRadius: '12px',
          padding: '14px 20px',
          fontSize: '14px',
          fontWeight: '500',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          maxWidth: '400px',
        },
        success: {
          style: {
            background: '#065f46',
            color: '#d1fae5',
            border: '1px solid #10b981',
          },
          iconTheme: {
            primary: '#10b981',
            secondary: '#ffffff',
          },
        },
        error: {
          style: {
            background: '#7f1d1d',
            color: '#fecaca',
            border: '1px solid #f43f5e',
          },
          iconTheme: {
            primary: '#f43f5e',
            secondary: '#ffffff',
          },
        },
      }}
    />
    <RouterProvider 
      router={router} 
      future={{ v7_startTransition: true }}
    />
    </CreationsProvider>
  </ThemeProvider>
)

createRoot(document.getElementById('root')).render(
  PUBLISHABLE_KEY ? (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <AppWrapper />
    </ClerkProvider>
  ) : (
    <AppWrapper />
  )
)
