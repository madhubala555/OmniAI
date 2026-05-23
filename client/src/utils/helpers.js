export const copyToClipboard = async (text, toast) => {
  if (!text) {
    toast?.error('Nothing to copy');
    return false;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      toast?.success('Copied to clipboard!');
      return true;
    }
    
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (successful) {
        toast?.success('Copied to clipboard!');
        return true;
      }
    } catch (err) {
      document.body.removeChild(textArea);
    }
    
    toast?.error('Failed to copy. Please select and copy manually.');
    return false;
  } catch (err) {
    console.error('Copy failed:', err);
    toast?.error('Failed to copy to clipboard');
    return false;
  }
};

export const downloadImage = async (url, filename, toast) => {
  if (!url) {
    toast?.error('No image to download');
    return false;
  }

  try {
    const response = await fetch(url, { mode: 'cors' });
    
    if (!response.ok) {
      throw new Error('Failed to fetch image');
    }
    
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename || `image-${Date.now()}.png`;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setTimeout(() => {
      window.URL.revokeObjectURL(blobUrl);
    }, 100);
    
    toast?.success('Image downloaded!');
    return true;
  } catch (err) {
    console.error('Download failed:', err);
    
    try {
      window.open(url, '_blank');
      toast?.success('Opening image in new tab. Right-click to save.');
      return true;
    } catch {
      toast?.error('Failed to download. Try right-clicking the image and "Save As".');
      return false;
    }
  }
};

export const getErrorMessage = (error) => {
  if (error.name === 'CanceledError' || error.name === 'AbortError') {
    return null;
  }
  
  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return 'Request timed out. Please try again with a simpler prompt.';
  }
  
  if (error.response?.status === 429) {
    const msg = error.response?.data?.message || '';
    if (msg.includes('quota') || msg.includes('exceeded')) {
      return 'AI quota exceeded. Please wait a few minutes or try with a new API key.';
    }
    return 'AI is busy. Please wait 30 seconds and try again.';
  }
  
  if (error.response?.status === 408) {
    return 'Request timed out. Please try a simpler prompt.';
  }
  
  if (error.response?.status === 413) {
    return 'File is too large. Please use a smaller file.';
  }
  
  if (error.response?.status === 503) {
    return 'AI service is temporarily busy. Please wait a moment and try again.';
  }
  
  if (error.response?.status === 500) {
    return 'Server error. Please try again in a few seconds.';
  }
  
  const serverMessage = error.response?.data?.message;
  if (serverMessage) {
    if (serverMessage.includes('busy') || serverMessage.includes('rate') || serverMessage.includes('limit')) {
      return 'AI is busy. Please wait 10-15 seconds before trying again.';
    }
    return serverMessage;
  }
  
  if (error.message) {
    if (error.message.includes('Network Error')) {
      return 'Network error. Please check your connection and try again.';
    }
    return error.message;
  }
  
  return 'An error occurred. Please try again.';
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

