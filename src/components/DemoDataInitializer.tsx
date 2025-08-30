import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Loader2, Database, Key, Users } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface DemoDataInitializerProps {
  onComplete: () => void;
}

export const DemoDataInitializer: React.FC<DemoDataInitializerProps> = ({ onComplete }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [credentials, setCredentials] = useState<any>(null);

  const initializeDemoData = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/init-demo`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCredentials(data.credentials);
        localStorage.setItem('demo-initialized', 'true');
        setTimeout(onComplete, 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to initialize demo data');
      }
    } catch (err) {
      console.error('Error initializing demo data:', err);
      setError('Failed to initialize demo data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if demo data was already initialized
    const isInitialized = localStorage.getItem('demo-initialized');
    if (isInitialized) {
      onComplete();
      return;
    }

    // Auto-initialize demo data
    initializeDemoData();
  }, []);

  if (credentials) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Database className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Demo Data Initialized!</CardTitle>
            <CardDescription>
              Your Devnovate platform is ready with sample content and users.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Key className="w-4 h-4" />
              <AlertDescription>
                <strong>Demo Credentials:</strong>
                <br />
                <div className="mt-2 space-y-2">
                  <div className="bg-gray-50 p-2 rounded text-sm">
                    <strong>Admin:</strong> admin@devnovate.com / admin123
                  </div>
                  <div className="bg-gray-50 p-2 rounded text-sm">
                    <strong>User:</strong> demo@devnovate.com / demo123
                  </div>
                </div>
              </AlertDescription>
            </Alert>

            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                Redirecting to the platform in a few seconds...
              </p>
              <Button onClick={onComplete} className="bg-blue-600 hover:bg-blue-700">
                Continue to Devnovate
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            {loading ? (
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            ) : (
              <Database className="w-8 h-8 text-blue-600" />
            )}
          </div>
          <CardTitle className="text-2xl">Setting up Devnovate</CardTitle>
          <CardDescription>
            {loading 
              ? "Initializing demo data and creating sample content..." 
              : "Welcome to your blogging platform!"
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {loading && (
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>Creating demo users...</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <Database className="w-4 h-4" />
                <span>Setting up sample blog posts...</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }} />
              </div>
            </div>
          )}

          {!loading && error && (
            <Button 
              onClick={initializeDemoData} 
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Try Again
            </Button>
          )}

          {!loading && !error && (
            <Button 
              onClick={initializeDemoData} 
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Initialize Demo Data
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};