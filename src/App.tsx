import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Navigation } from './components/Navigation';
import { LoginForm } from './components/auth/LoginForm';
import { SignupForm } from './components/auth/SignupForm';
import { DemoDataInitializer } from './components/DemoDataInitializer';
import { LoadingScreen } from './components/common/LoadingScreen';
import { Footer } from './components/common/Footer';
import { MainRouter } from './components/router/MainRouter';
import { useAppState } from './hooks/useAppState';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const {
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
  } = useAppState(loading);

  if (loading) {
    return <LoadingScreen />;
  }

  if (showInitializer) {
    return <DemoDataInitializer onComplete={() => setShowInitializer(false)} />;
  }

  // Render auth forms without navigation
  if (currentView === 'login') {
    return (
      <LoginForm
        onSuccess={handleLoginSuccess}
        onSwitchToSignup={() => handleViewChange('signup')}
      />
    );
  }

  if (currentView === 'signup') {
    return (
      <SignupForm
        onSuccess={handleLoginSuccess}
        onSwitchToLogin={() => handleViewChange('login')}
      />
    );
  }

  // Main app layout with navigation
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentView={currentView} onViewChange={handleViewChange} />
      
      <MainRouter
        currentView={currentView}
        selectedBlogId={selectedBlogId}
        user={user}
        handleViewChange={handleViewChange}
        handleViewBlog={handleViewBlog}
        handleLoginSuccess={handleLoginSuccess}
        handleWriteSuccess={handleWriteSuccess}
        handleWriteCancel={handleWriteCancel}
        handleBackFromBlog={handleBackFromBlog}
      />

      <Footer onViewChange={handleViewChange} />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;