import { CheckIcon } from "lucide-react";

import { AccountButton } from "~/components/auth/account-links";
import { PlanButton } from "~/components/billing/plan-button";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { PLANS, type PlanId } from "~/lib/billing/plans";
import { cn } from "~/lib/cn";

export function PricingCards({ currentPlan }: { currentPlan?: PlanId }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {Object.entries(PLANS).map(([id, plan]) => (
        <Card
          className={cn(
            "flex flex-col gap-5 p-6",
            currentPlan === id && "border-primary ring-1 ring-primary/20"
          )}
          key={id}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-lg">{plan.name}</h3>
              {currentPlan === id ? (
                <span className="rounded-full bg-primary/10 px-2 py-1 font-medium text-primary text-xs">
                  Current plan
                </span>
              ) : null}
            </div>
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
              ...(id === "free"
                ? ["Website widget", "Playground, feedback, and citations"]
                : id === "starter"
                  ? ["Everything in Free", "Voice input"]
                  : ["Everything in Starter"]),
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
                <PlanButton label="Switch to Free" manage />
              )
            ) : (
              <AccountButton className="mt-auto" variant="outline" />
            )
          ) : (
            <PlanButton
              manage={currentPlan === id}
              plan={id as "starter" | "pro"}
            />
          )}
        </Card>
      ))}
    </div>
  );
}
