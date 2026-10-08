import "server-only";

import Stripe from "stripe";

import { ApiError } from "~/lib/api";
import { type PaidPlanId, PLANS } from "~/lib/billing/plans";

import { env } from "~/env";

export function stripeClient() {
  if (!env.STRIPE_SECRET_KEY?.startsWith("sk_test_"))
    throw new ApiError(
      "Billing is temporarily unavailable. Please try again later.",
      503
    );

  return new Stripe(env.STRIPE_SECRET_KEY, {
    timeout: 15_000,
    maxNetworkRetries: 1,
  });
}

export async function getPlanPrice(stripe: Stripe, plan: PaidPlanId) {
  const lookupKey = `askumo_${plan}_monthly`;
  const prices = await stripe.prices.list({
    lookup_keys: [lookupKey],
    active: true,
    limit: 1,
  });
  const existing = prices.data[0];

  if (
    existing &&
    existing.unit_amount === PLANS[plan].price * 100 &&
    existing.currency === "usd" &&
    existing.recurring?.interval === "month"
  )
    return existing;

  const product = await stripe.products.create(
    { name: `Askumo ${PLANS[plan].name}`, metadata: { askumo_plan: plan } },
    { idempotencyKey: `askumo-product-${plan}-v1` }
  );

  return stripe.prices.create(
    {
      currency: "usd",
      unit_amount: PLANS[plan].price * 100,
      recurring: { interval: "month" },
      product: product.id,
      lookup_key: lookupKey,
      metadata: { askumo_plan: plan },
    },
    { idempotencyKey: `askumo-price-${plan}-v1` }
  );
}

export async function getPortalConfiguration(stripe: Stripe) {
  const configs = await stripe.billingPortal.configurations.list({
    active: true,
    limit: 100,
  });
  const existing = configs.data.find(
    (config) => config.metadata?.askumo === "v1"
  );
  if (existing) return existing.id;

  const prices = await Promise.all([
    getPlanPrice(stripe, "starter"),
    getPlanPrice(stripe, "pro"),
  ]);

  const config = await stripe.billingPortal.configurations.create(
    {
      metadata: { askumo: "v1" },
      business_profile: { headline: "Manage your Askumo subscription" },
      features: {
        invoice_history: { enabled: true },
        payment_method_update: { enabled: true },
        subscription_cancel: { enabled: true, mode: "at_period_end" },
        subscription_update: {
          enabled: true,
          default_allowed_updates: ["price"],
          proration_behavior: "create_prorations",
          products: prices.map((price) => ({
            product:
              typeof price.product === "string"
                ? price.product
                : price.product.id,
            prices: [price.id],
          })),
        },
      },
    },
    { idempotencyKey: "askumo-portal-v1" }
  );

  return config.id;
}
