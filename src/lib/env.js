const placeholderValues = new Set([
  "",
  "https://your-project.supabase.co",
  "your-anon-key",
  "your_supabase_project_url",
  "your_supabase_anon_key",
]);

export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? "",
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? "",
  unsplashAccessKey: import.meta.env.VITE_UNSPLASH_ACCESS_KEY ?? "",
};

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl &&
    env.supabaseAnonKey &&
    !placeholderValues.has(env.supabaseUrl) &&
    !placeholderValues.has(env.supabaseAnonKey)
);

export function requireSupabaseConfig() {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    );
  }
  return env;
}
