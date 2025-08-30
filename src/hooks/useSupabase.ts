import { supabase } from '../utils/supabase/client';

/**
 * Hook to get the singleton Supabase client instance
 * This ensures we never create multiple GoTrueClient instances
 */
export const useSupabase = () => {
  return supabase;
};