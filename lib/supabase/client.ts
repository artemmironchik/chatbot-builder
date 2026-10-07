import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseConfig } from "~/lib/supabase/config";

export function createClient() {
  const { anonKey, url } = getSupabaseConfig();
  return createBrowserClient(url, anonKey);
}
