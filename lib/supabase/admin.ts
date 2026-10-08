import "server-only";

import { createClient } from "@supabase/supabase-js";

import { ApiError } from "~/lib/api";

import type { Database } from "~/types/database";

import { env } from "~/env";

export function createAdminClient() {
  if (!(env.SUPABASE_SECRET_KEY && env.NEXT_PUBLIC_SUPABASE_URL))
    throw new ApiError(
      "Billing is temporarily unavailable. Please try again later.",
      503
    );

  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
