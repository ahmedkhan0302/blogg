import { supabase } from './client';

/**
 * Debug utility to check Supabase client status
 * This can help identify if there are multiple instances or connection issues
 */
export const debugSupabaseClient = () => {
  if (typeof window !== 'undefined') {
    console.log('Supabase Client Debug Info:', {
      clientExists: !!supabase,
      authExists: !!supabase?.auth,
      storageKey: supabase?.auth?.storageKey || 'unknown',
      url: supabase?.supabaseUrl || 'unknown',
      timestamp: new Date().toISOString(),
    });
  }
};

/**
 * Check for multiple Supabase client instances in the global scope
 * This helps identify if there are any duplicate clients
 */
export const checkForMultipleClients = () => {
  if (typeof window !== 'undefined') {
    // Look for any Supabase-related objects in the global scope
    const globalKeys = Object.keys(window).filter(key => 
      key.toLowerCase().includes('supabase') || 
      key.toLowerCase().includes('gotrue')
    );
    
    if (globalKeys.length > 0) {
      console.warn('Found potential Supabase-related global objects:', globalKeys);
    }
  }
};