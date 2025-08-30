import React from 'react';
import { View } from '../../types/app';

interface ProtectedRouteProps {
  type: 'auth' | 'admin';
  currentView: View;
  hasAccess: boolean;
  onViewChange: (view: View) => void;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  type,
  currentView,
  hasAccess,
  onViewChange,
  children
}) => {
  if (hasAccess) {
    return <>{children}</>;
  }

  const isAuthRequired = type === 'auth' && 
    (currentView === 'write' || currentView === 'profile' || currentView === 'my-blogs');
  
  const isAdminRequired = type === 'admin' && currentView === 'admin';

  if (isAuthRequired) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          Sign in required
        </h2>
        <p className="text-gray-600 mb-6">
          Please sign in to access this feature.
        </p>
        <button
          onClick={() => onViewChange('login')}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (isAdminRequired) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          Admin access required
        </h2>
        <p className="text-gray-600 mb-6">
          You don't have permission to access the admin dashboard.
        </p>
        <button
          onClick={() => onViewChange('home')}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Go Home
        </button>
      </div>
    );
  }

  return null;
};