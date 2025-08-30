import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../utils/supabase/client';
import { projectId } from '../utils/supabase/info';
import { debugSupabaseClient, checkForMultipleClients } from '../utils/supabase/debug';

interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  loading: boolean;
  getAuthToken: () => string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  // Using the centralized Supabase client

  useEffect(() => {
    // Debug: Check for multiple clients (only in development)
    if (process.env.NODE_ENV === 'development') {
      debugSupabaseClient();
      checkForMultipleClients();
    }

    // Check if user is already logged in
    checkAuthStatus();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setAccessToken(null);
      }
    });

    // Cleanup subscription on component unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const checkAuthStatus = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session error:', sessionError);
        setLoading(false);
        return;
      }
      
      if (session?.access_token) {
        setAccessToken(session.access_token);
        
        // Fetch user profile from backend
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/profile`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const { profile } = await response.json();
          setUser({
            id: profile.id,
            email: profile.email,
            name: profile.name,
            role: profile.role
          });
        } else {
          // If profile fetch fails, clear the session
          console.warn('Failed to fetch user profile, clearing session');
          await supabase.auth.signOut();
        }
      }
    } catch (error) {
      console.error('Auth status check failed:', error);
      // Clear any partial auth state on error
      setUser(null);
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/signup`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, name })
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error };
      }

      return { success: true };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, error: 'Signup failed. Please try again.' };
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.session?.access_token) {
        setAccessToken(data.session.access_token);

        // Fetch user profile from backend
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/profile`, {
          headers: {
            'Authorization': `Bearer ${data.session.access_token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const { profile } = await response.json();
          setUser({
            id: profile.id,
            email: profile.email,
            name: profile.name,
            role: profile.role
          });
          return { success: true };
        } else {
          return { success: false, error: 'Failed to fetch user profile' };
        }
      }

      return { success: false, error: 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setAccessToken(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getAuthToken = () => accessToken;

  const value = {
    user,
    login,
    signup,
    logout,
    loading,
    getAuthToken
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};