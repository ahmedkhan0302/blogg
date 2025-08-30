import React from 'react';
import { HomePage } from '../HomePage';
import { BlogEditor } from '../BlogEditor';
import { TrendingBlogs } from '../TrendingBlogs';
import { SearchPage } from '../SearchPage';
import { UserProfile } from '../UserProfile';
import { MyBlogs } from '../MyBlogs';
import { AdminDashboard } from '../AdminDashboard';
import { BlogViewer } from '../BlogViewer';
import { ProtectedRoute } from '../common/ProtectedRoute';
import { View, ViewHandlers } from '../../types/app';

interface MainRouterProps extends ViewHandlers {
  currentView: View;
  selectedBlogId: string | null;
  user: any;
}

export const MainRouter: React.FC<MainRouterProps> = ({
  currentView,
  selectedBlogId,
  user,
  handleViewChange,
  handleViewBlog,
  handleWriteSuccess,
  handleWriteCancel,
  handleBackFromBlog
}) => {
  return (
    <main>
      {currentView === 'home' && (
        <HomePage onViewBlog={handleViewBlog} />
      )}
      
      {currentView === 'write' && (
        <ProtectedRoute
          type="auth"
          currentView={currentView}
          hasAccess={!!user}
          onViewChange={handleViewChange}
        >
          <BlogEditor
            onSuccess={handleWriteSuccess}
            onCancel={handleWriteCancel}
          />
        </ProtectedRoute>
      )}
      
      {currentView === 'trending' && (
        <TrendingBlogs onViewBlog={handleViewBlog} />
      )}
      
      {currentView === 'search' && (
        <SearchPage onViewBlog={handleViewBlog} />
      )}
      
      {currentView === 'profile' && (
        <ProtectedRoute
          type="auth"
          currentView={currentView}
          hasAccess={!!user}
          onViewChange={handleViewChange}
        >
          <UserProfile />
        </ProtectedRoute>
      )}
      
      {currentView === 'my-blogs' && (
        <ProtectedRoute
          type="auth"
          currentView={currentView}
          hasAccess={!!user}
          onViewChange={handleViewChange}
        >
          <MyBlogs
            onWriteNew={() => handleViewChange('write')}
            onViewBlog={handleViewBlog}
          />
        </ProtectedRoute>
      )}
      
      {currentView === 'admin' && (
        <ProtectedRoute
          type="admin"
          currentView={currentView}
          hasAccess={user?.role === 'admin'}
          onViewChange={handleViewChange}
        >
          <AdminDashboard />
        </ProtectedRoute>
      )}
      
      {currentView === 'view-blog' && selectedBlogId && (
        <BlogViewer
          blogId={selectedBlogId}
          onBack={handleBackFromBlog}
        />
      )}
    </main>
  );
};