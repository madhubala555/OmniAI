import React from 'react'
import { Route, Routes } from 'react-router-dom'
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
import { Toaster } from 'react-hot-toast'
import { SignIn, SignUp } from '@clerk/clerk-react'
import { Sparkles, ArrowRight, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

const AuthPage = ({ type }) => {
  const isSignIn = type === 'sign-in'
  
  return (
    <div className="min-h-screen bg-slate-800 flex items-center justify-center p-4 overflow-x-hidden">
              <div className="w-full max-w-md">
        <Link 
          to="/" 
          className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-300 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>
        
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

const App = () => {
  return (
    <div>
      <Toaster position='top-center' />
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/sign-in/*' element={<AuthPage type="sign-in" />} />
        <Route path='/sign-up/*' element={<AuthPage type="sign-up" />} />
        <Route path='ai' element={<Layout/>}>
          <Route index element={<Dashboard/>} />
          <Route path='write-article' element={<WriteArticle />} />
          <Route path='blog-titles' element={<BlogTitles />} />
          <Route path='generate-images' element={<GenerateImages />} />
          <Route path='remove-background' element={<RemoveBackground />} />
          <Route path='remove-object' element={<RemoveObject />} />
          <Route path='review-resume' element={<ReviewResume />} />
          <Route path='community' element={<Community />} />
          <Route path='settings' element={<Settings />} />
        </Route>      
      </Routes>
    </div>
  )
}

export default App
