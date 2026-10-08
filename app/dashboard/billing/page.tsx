import { Suspense } from "react";

import { CheckoutResult } from "~/components/billing/checkout-result";
import { PlanButton } from "~/components/billing/plan-button";
import { PricingCards } from "~/components/billing/pricing-cards";
import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { Card } from "~/ui/card";

import { getBillingAccount } from "~/lib/billing/account";
import { requireUser } from "~/lib/supabase/auth";

export default function BillingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading billing…" />}>
      <BillingContent searchParams={searchParams} />
    </Suspense>
  );
}

async function BillingContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { account, plan, planId } = await getBillingAccount(
    user.supabase,
    user.id
  );
  const params = await searchParams;
  const sessionId =
    typeof params.session_id === "string" &&
    params.session_id.startsWith("cs_test_")
      ? params.session_id
      : undefined;
  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        description="Choose the right space for your assistants. Change or cancel your subscription at any time."
        title="Plan and billing"
      />
      <CheckoutResult
        canceled={params.checkout === "canceled"}
        refresh={params.refresh === "1"}
        sessionId={sessionId}
      />
      <Card className="flex flex-wrap items-start justify-between gap-4 p-6">
        <div className="space-y-2">
          <h2 className="font-semibold text-xl">{plan.name} plan</h2>
          <p className="text-muted-foreground text-sm">
            {plan.bots} chatbot{plan.bots > 1 ? "s" : ""} · {plan.files} files ·{" "}
            {plan.questions.toLocaleString("en-US")} questions per month
          </p>
          {account?.period_end ? (
            <p className="text-muted-foreground text-sm">
              {account.cancel_at_period_end ? "Ends" : "Current period ends"}{" "}
              {account.period_end.slice(0, 10)}
            </p>
          ) : null}
          {account?.status === "past_due" ? (
            <p className="text-destructive text-sm">
              Payment needs attention. Update your payment method to restore
              your plan.
            </p>
          ) : null}
        </div>
        {account?.customer_id ? <PlanButton manage /> : null}
      </Card>
      {(params.plan === "starter" || params.plan === "pro") &&
      params.plan !== planId ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
          <p className="text-sm">
            Continue with{" "}
            {params.plan === "starter" ? "Starter for $9" : "Pro for $19"} per
            month.
          </p>
          <PlanButton plan={params.plan} />
        </Card>
      ) : null}
      <PricingCards currentPlan={planId} />
      <p className="text-muted-foreground text-sm">
        Question and file limits are shared across all chatbots in this account.
        Canceling preserves existing knowledge and chatbots.
      </p>
    </div>
  );
}
