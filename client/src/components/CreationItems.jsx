import React from 'react'
import { Download, Heart, Calendar } from 'lucide-react'

const CreationItems = ({ creation }) => {
  if (!creation) {
    return null
  }

  const handleDownload = () => {
    if (creation.type === 'image') {
      const link = document.createElement('a')
      link.href = creation.content
      link.download = 'ai-image-' + creation.id + '.jpg'
      link.click()
    } else {
      const blob = new Blob([creation.content], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'ai-article-' + creation.id + '.txt'
      link.click()
      URL.revokeObjectURL(url)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className='bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow'>
      {creation.type === 'image' ? (
        <div className='mb-4'>
          <img 
            src={creation.content} 
            alt={creation.prompt}
            className='w-full h-48 object-cover rounded-lg'
          />
        </div>
      ) : (
        <div className='mb-4'>
          <div className='bg-gray-100 p-4 rounded-lg h-48 overflow-y-auto'>
            <p className='text-sm text-gray-700 whitespace-pre-wrap'>
              {creation.content.length > 200 
                ? creation.content.substring(0, 200) + '...' 
                : creation.content
              }
            </p>
          </div>
        </div>
      )}
      
      <div className='space-y-3'>
        <div>
          <h3 className='font-semibold text-gray-900 mb-1'>
            {creation.prompt}
          </h3>
          <div className='flex items-center gap-4 text-sm text-gray-500'>
            <div className='flex items-center gap-1'>
              <Calendar className='w-4 h-4' />
              {formatDate(creation.created_at)}
            </div>
            <div className='flex items-center gap-1'>
              <Heart className='w-4 h-4' />
              {creation.likes}
            </div>
          </div>
        </div>
        
        <button
          onClick={handleDownload}
          className='w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors'
        >
          <Download className='w-4 h-4' />
          Download
        </button>
      </div>
    </div>
  )
}

export default CreationItems
