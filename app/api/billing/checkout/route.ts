import { z } from "zod";

import { ApiError, apiResponse } from "~/lib/api";
import { getBillingAccount } from "~/lib/billing/account";
import { billingUser } from "~/lib/billing/auth";
import {
  getPlanPrice,
  getPortalConfiguration,
  stripeClient,
} from "~/lib/billing/stripe";
import { createAdminClient } from "~/lib/supabase/admin";

export function POST(request: Request) {
  return apiResponse(async () => {
    const user = await billingUser(request);
    const billingUrl = `${new URL(request.url).origin}/dashboard/billing`;

    const parsed = z
      .object({ plan: z.enum(["starter", "pro"]) })
      .safeParse(await request.json());

    if (!parsed.success) throw new ApiError("Choose Starter or Pro.");

    const { account } = await getBillingAccount(user.supabase, user.id);
    const stripe = stripeClient();
    const admin = createAdminClient();
    const customer =
      account?.customer_id ??
      (
        await stripe.customers.create(
          { email: user.email, metadata: { askumo_owner_id: user.id } },
          { idempotencyKey: `askumo-customer-${user.id}` }
        )
      ).id;

    const subscriptions = await stripe.subscriptions.list({
      customer,
      status: "all",
      limit: 100,
    });
    const existing = subscriptions.data.find(
      (subscription) =>
        !["canceled", "incomplete_expired"].includes(subscription.status)
    );

    if (existing) {
      const portal = await stripe.billingPortal.sessions.create({
        customer,
        configuration: await getPortalConfiguration(stripe),
        return_url: `${billingUrl}?refresh=1`,
      });

      return { url: portal.url };
    }

    const { error } = account
      ? { error: null }
      : await admin.from("billing_accounts").upsert({
          owner_id: user.id,
          customer_id: customer,
          plan: "free",
          status: "inactive",
          subscription_id: null,
          period_end: null,
          cancel_at_period_end: false,
        });

    if (error)
      throw new ApiError("Unable to start checkout. Please try again.", 503);

    const price = await getPlanPrice(stripe, parsed.data.plan);
    const openSessions = await stripe.checkout.sessions.list({
      customer,
      status: "open",
      limit: 10,
    });
    const previous = openSessions.data[0];

    if (previous) {
      const items = await stripe.checkout.sessions.listLineItems(previous.id, {
        limit: 1,
      });

      if (items.data[0]?.price?.id === price.id && previous.url)
        return { url: previous.url };

      await stripe.checkout.sessions.expire(previous.id);
    }

    const session = await stripe.checkout.sessions.create(
      {
        customer,
        mode: "subscription",
        managed_payments: { enabled: false },
        allowed_payment_method_types: ["card"],
        line_items: [{ price: price.id, quantity: 1 }],
        client_reference_id: user.id,
        subscription_data: { metadata: { askumo_owner_id: user.id } },
        success_url: `${billingUrl}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${billingUrl}?checkout=canceled`,
      },
      {
        idempotencyKey: `askumo-checkout-${user.id}-${account?.subscription_id ?? "first"}-${previous?.id ?? Math.floor(Date.now() / 600_000)}`,
      }
    );

    if (!session.url) throw new ApiError("Unable to open checkout.", 503);

    return { url: session.url };
  });
}
