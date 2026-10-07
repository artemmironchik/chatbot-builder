import { redirect } from "next/navigation";

import { createClient } from "~/lib/supabase/server";

export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect("/sign-in");
  }

  const claims = data.claims;

  return {
    email: typeof claims.email === "string" ? claims.email : "",
    id: claims.sub,
    supabase,
  };
}
