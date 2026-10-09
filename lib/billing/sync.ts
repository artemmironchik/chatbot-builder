import "server-only";

import type Stripe from "stripe";
import { z } from "zod";

import { ApiError } from "~/lib/api";
import { stripeClient } from "~/lib/billing/stripe";
import { createAdminClient } from "~/lib/supabase/admin";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

export async function syncSubscription(
  subscriptionId: string,
  expectedOwner?: string
) {
  const stripe = stripeClient();

  // Always read current Stripe state so retries and delayed events cannot restore an old plan.
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  if (subscription.livemode)
    throw new ApiError("Only test subscriptions are supported.", 400);

  const ownerId = subscription.metadata.askumo_owner_id;
  if (!(ownerId || expectedOwner)) return;
  if (
    typeof ownerId !== "string" ||
    !z.uuid().safeParse(ownerId).success ||
    (expectedOwner && ownerId !== expectedOwner)
  )
    throw new ApiError("Subscription not found.", 404);

  const item = subscription.items.data[0];
  if (!item) throw new ApiError("Subscription plan not supported.", 400);

  const price = item.price;
  const plan =
    price?.lookup_key === "askumo_starter_monthly"
      ? "starter"
      : price?.lookup_key === "askumo_pro_monthly"
        ? "pro"
        : null;
  if (!plan) throw new ApiError("Subscription plan not supported.", 400);

  const customer =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;
  const admin = createAdminClient();
  const { data: current, error: readError } = await admin
    .from("billing_accounts")
    .select("subscription_id,customer_id")
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (readError) throw new ApiError("Unable to update your subscription.", 503);
  if (!current || current.customer_id !== customer)
    throw new ApiError("Subscription not found.", 404);
  if (current?.subscription_id && current.subscription_id !== subscription.id) {
    const previous = await stripe.subscriptions.retrieve(
      current.subscription_id
    );
    if (
      !["canceled", "incomplete_expired"].includes(previous.status) ||
      ["canceled", "incomplete_expired"].includes(subscription.status)
    )
      return;
  }

  const { error } = await admin.from("billing_accounts").upsert({
    owner_id: ownerId,
    customer_id: customer,
    subscription_id: subscription.id,
    plan,
    status: subscription.status,
    period_end: new Date(item.current_period_end * 1000).toISOString(),
    cancel_at_period_end: subscription.cancel_at_period_end,
  });

  if (error)
    throw new ApiError(
      "Unable to update your subscription. Please try again.",
      503
    );
  invalidateWorkspace();
}

export function subscriptionIdFromEvent(event: Stripe.Event) {
  if (event.type.startsWith("customer.subscription."))
    return (event.data.object as Stripe.Subscription).id;

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    return typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id;
  }
}
