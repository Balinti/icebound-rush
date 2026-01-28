import { createClient } from '@supabase/supabase-js';

// App-specific Supabase client using env vars
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create client only if we have credentials
export const supabaseApp = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const hasAppSupabase = () => Boolean(supabaseUrl && supabaseAnonKey);
