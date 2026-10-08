import { z } from "zod";

import { ApiError, apiResponse } from "~/lib/api";
import { getBillingAccount } from "~/lib/billing/account";
import { billingUser } from "~/lib/billing/auth";
import { stripeClient } from "~/lib/billing/stripe";
import { syncSubscription } from "~/lib/billing/sync";

export function POST(request: Request) {
  return apiResponse(async () => {
    const user = await billingUser(request);

    const parsed = z
      .object({
        sessionId: z.string().startsWith("cs_test_").max(200).optional(),
      })
      .safeParse(await request.json());

    if (!parsed.success) throw new ApiError("Checkout not found.", 404);

    const stripe = stripeClient();

    if (parsed.data.sessionId) {
      const session = await stripe.checkout.sessions.retrieve(
        parsed.data.sessionId
      );

      if (
        session.livemode ||
        session.client_reference_id !== user.id ||
        session.status !== "complete" ||
        session.payment_status !== "paid"
      )
        throw new ApiError("Checkout has not completed.");

      const subscription =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;
      if (!subscription) throw new ApiError("Subscription not found.", 404);

      await syncSubscription(subscription, user.id);
    } else {
      const { account } = await getBillingAccount(user.supabase, user.id);
      if (account?.subscription_id)
        await syncSubscription(account.subscription_id, user.id);
    }

    return { success: true };
  });
}
