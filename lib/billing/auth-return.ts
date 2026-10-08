export function billingReturn(plan: unknown) {
  return plan === "starter" || plan === "pro"
    ? `/dashboard/billing?plan=${plan}`
    : "/dashboard";
}
