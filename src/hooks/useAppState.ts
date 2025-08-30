import { useState, useEffect } from 'react';
import { View, AppState, ViewHandlers } from '../types/app';

export const useAppState = (loading: boolean): AppState & ViewHandlers & { setShowInitializer: (show: boolean) => void } => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null);
  const [showInitializer, setShowInitializer] = useState(false);

  useEffect(() => {
    // Check if demo data needs to be initialized
    const isInitialized = localStorage.getItem('demo-initialized');
    if (!isInitialized && !loading) {
      setShowInitializer(true);
    }
  }, [loading]);

  const handleViewChange = (view: View) => {
    setCurrentView(view);
    setSelectedBlogId(null);
  };

  const handleViewBlog = (blogId: string) => {
    setSelectedBlogId(blogId);
    setCurrentView('view-blog');
  };

  const handleLoginSuccess = () => {
    setCurrentView('home');
  };

  const handleWriteSuccess = () => {
    setCurrentView('my-blogs');
  };

  const handleWriteCancel = () => {
    setCurrentView('home');
  };

  const handleBackFromBlog = () => {
    setCurrentView('home');
  };

  return {
    currentView,
    selectedBlogId,
    showInitializer,
    handleViewChange,
    handleViewBlog,
    handleLoginSuccess,
    handleWriteSuccess,
    handleWriteCancel,
    handleBackFromBlog,
    setShowInitializer
  };
};