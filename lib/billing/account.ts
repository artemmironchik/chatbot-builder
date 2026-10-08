import "server-only";

import { ApiError } from "~/lib/api";
import { PLANS } from "~/lib/billing/plans";
import type { createClient } from "~/lib/supabase/server";

export async function getBillingAccount(
  supabase: Awaited<ReturnType<typeof createClient>>,
  ownerId: string
) {
  const { data, error } = await supabase
    .from("billing_accounts")
    .select("*")
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error)
    throw new ApiError("Unable to load your plan. Please try again.", 503);

  const active =
    data &&
    ["active", "trialing"].includes(data.status) &&
    Date.parse(data.period_end ?? "") > Date.now();
  const planId = active ? data.plan : "free";

  return { account: data, planId, plan: PLANS[planId] };
}
