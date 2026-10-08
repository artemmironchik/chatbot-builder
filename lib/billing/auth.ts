import "server-only";

import { ApiError, requireMutation } from "~/lib/api";
import { createClient } from "~/lib/supabase/server";

export async function billingUser(request: Request) {
  requireMutation(request);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub)
    throw new ApiError("Please sign in to continue.", 401);

  return {
    supabase,
    id: data.claims.sub,
    email:
      typeof data.claims.email === "string" ? data.claims.email : undefined,
  };
}
