import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// Singleton Supabase client to avoid multiple instances
let supabaseInstance: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient => {
  if (!supabaseInstance) {
    supabaseInstance = createClient(
      `https://${projectId}.supabase.co`,
      publicAnonKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          // Use a unique storage key to avoid conflicts
          storageKey: `devnovate-auth-${projectId}`,
          storage: window.localStorage,
        },
        global: {
          headers: {
            'X-Client-Info': 'devnovate-blog-platform',
          },
        },
      }
    );
  }
  
  return supabaseInstance;
};

// Export the singleton instance for direct use
export const supabase = getSupabaseClient();

// Helper function to reset the client instance (useful for testing or logout)
export const resetSupabaseClient = (): void => {
  supabaseInstance = null;
};