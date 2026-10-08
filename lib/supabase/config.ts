import { env } from "~/env";

export function isSupabaseConfigured() {
  return Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getSupabaseConfig() {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!(url && anonKey)) {
    throw new Error(
      "Add the Supabase project URL and publishable key to your environment."
    );
  }

  return { anonKey, url };
}
