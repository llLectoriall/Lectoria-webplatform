export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? '',
  supabaseKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '',
};

export const isSupabaseConfigured = env.supabaseUrl.length > 0 && env.supabaseKey.length > 0;
