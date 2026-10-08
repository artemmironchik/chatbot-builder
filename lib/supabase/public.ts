import "server-only";
import { createClient } from "@supabase/supabase-js";

import { getSupabaseConfig } from "~/lib/supabase/config";

import type { Database } from "~/types/database";
export function createPublicClient() {
  const { url, anonKey } = getSupabaseConfig();
  return createClient<Database>(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
