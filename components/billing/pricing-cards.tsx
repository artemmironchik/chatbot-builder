import { CheckIcon } from "lucide-react";

import { AccountButton } from "~/components/auth/account-links";
import { PlanButton } from "~/components/billing/plan-button";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { PLANS, type PlanId } from "~/lib/billing/plans";

export function PricingCards({ currentPlan }: { currentPlan?: PlanId }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {Object.entries(PLANS).map(([id, plan]) => (
        <Card className="flex flex-col gap-5 p-6" key={id}>
          <div>
            <h3 className="font-semibold text-lg">{plan.name}</h3>
            <p className="mt-1 text-muted-foreground text-sm">
              {id === "free"
                ? "Explore what Askumo can do."
                : id === "starter"
                  ? "An affordable start for one website."
                  : "More assistants for a growing business."}
            </p>
          </div>
          <p className="font-semibold text-4xl">
            ${plan.price}{" "}
            <span className="font-normal text-base text-muted-foreground">
              {id === "free" ? "forever" : "per month"}
            </span>
          </p>
          <ul className="flex flex-col gap-3 text-sm">
            {[
              `${plan.bots} chatbot${plan.bots > 1 ? "s" : ""}`,
              `${plan.files} knowledge files · 3 MB each`,
              `${plan.questions.toLocaleString("en-US")} questions per month`,
              "Website widget and voice input",
              "Answer feedback and source citations",
            ].map((feature) => (
              <li className="flex items-start gap-2" key={feature}>
                <CheckIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-success-foreground"
                />
                {feature}
              </li>
            ))}
          </ul>
          {id === "free" ? (
            currentPlan ? (
              currentPlan === "free" ? (
                <Button className="mt-auto" disabled variant="outline">
                  Current plan
                </Button>
              ) : (
                <PlanButton manage />
              )
            ) : (
              <AccountButton className="mt-auto" variant="outline" />
            )
          ) : (
            <PlanButton
              disabled={currentPlan === id}
              plan={id as "starter" | "pro"}
            />
          )}
        </Card>
      ))}
    </div>
  );
}
