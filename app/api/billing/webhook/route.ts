import { ApiError, apiResponse } from "~/lib/api";
import { stripeClient } from "~/lib/billing/stripe";
import { subscriptionIdFromEvent, syncSubscription } from "~/lib/billing/sync";

import { tryCatch } from "~/utils/try-catch";

import { env } from "~/env";

export function POST(request: Request) {
  return apiResponse(async () => {
    const signature = request.headers.get("stripe-signature");
    if (!(signature && env.STRIPE_WEBHOOK_SECRET))
      throw new ApiError("Invalid webhook signature.", 400);

    const result = await tryCatch(
      stripeClient().webhooks.constructEventAsync(
        await request.text(),
        signature,
        env.STRIPE_WEBHOOK_SECRET
      )
    );

    if (result.error || result.data.livemode)
      throw new ApiError("Invalid webhook event.", 400);

    const id = subscriptionIdFromEvent(result.data);
    if (id) await syncSubscription(id);

    return { received: true };
  });
}
