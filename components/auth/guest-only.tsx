import { redirect } from "next/navigation";
import type { PropsWithChildren } from "react";

import { isSupabaseConfigured } from "~/lib/supabase/config";
import { createClient } from "~/lib/supabase/server";

import { ROUTES } from "~/constants/routes";

export async function GuestOnly({ children }: PropsWithChildren) {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    if (!error && data?.claims?.sub) redirect(ROUTES.DASHBOARD);
  }
  return children;
}
