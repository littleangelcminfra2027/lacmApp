import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@env';

export const env = {
  supabaseUrl: SUPABASE_URL?.trim() ?? '',
  supabaseAnonKey: SUPABASE_ANON_KEY?.trim() ?? '',
} as const;

/**
 * False until real Supabase keys are added to `.env`. While false the app runs
 * in demo mode with local sample data, so screens can be built and tested
 * before the backend is ready.
 */
export const isSupabaseConfigured =
  env.supabaseUrl.startsWith('https://') && env.supabaseAnonKey.length > 0;
