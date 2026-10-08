import { ApiError, apiResponse } from "~/lib/api";
import { getBillingAccount } from "~/lib/billing/account";
import { billingUser } from "~/lib/billing/auth";
import { getPortalConfiguration, stripeClient } from "~/lib/billing/stripe";

export function POST(request: Request) {
  return apiResponse(async () => {
    const user = await billingUser(request);

    const { account } = await getBillingAccount(user.supabase, user.id);
    if (!account?.customer_id)
      throw new ApiError("No subscription to manage.", 404);

    const stripe = stripeClient();

    // Refresh current subscription state when the customer returns from the portal.
    const portal = await stripe.billingPortal.sessions.create({
      customer: account.customer_id,
      configuration: await getPortalConfiguration(stripe),
      return_url: `${new URL(request.url).origin}/dashboard/billing?refresh=1`,
    });

    return { url: portal.url };
  });
}
