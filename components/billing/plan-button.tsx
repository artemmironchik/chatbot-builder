"use client";

import { useState } from "react";

import { useSignedIn } from "~/components/providers/auth-provider";

import { Button } from "~/ui/button";
import { toast } from "~/ui/toast-helpers";

import type { PaidPlanId } from "~/lib/billing/plans";
import { clientRequest } from "~/lib/client-request";

import { tryCatch } from "~/utils/try-catch";

export function PlanButton({
  plan,
  manage = false,
  disabled = false,
}: {
  plan?: PaidPlanId;
  manage?: boolean;
  disabled?: boolean;
}) {
  const signedIn = useSignedIn();
  const [pending, setPending] = useState(false);

  async function open() {
    if (!signedIn) {
      window.location.assign(`/sign-in?plan=${plan ?? "starter"}`);
      return;
    }

    setPending(true);

    const result = await tryCatch(
      clientRequest<{ url: string }>(
        manage ? "/api/billing/portal" : "/api/billing/checkout",
        "POST",
        manage ? undefined : { plan }
      )
    );

    if (result.error) {
      toast.error(result.error.message);
      setPending(false);
    } else window.location.assign(result.data.url);
  }

  return (
    <Button
      className="mt-auto"
      disabled={disabled || pending || signedIn === null}
      onClick={open}
      variant={manage ? "outline" : "default"}
    >
      {pending
        ? "Opening…"
        : manage
          ? "Manage subscription"
          : disabled
            ? "Current plan"
            : `Choose ${plan === "pro" ? "Pro" : "Starter"}`}
    </Button>
  );
}
