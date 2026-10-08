"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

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
  label,
}: {
  plan?: PaidPlanId;
  manage?: boolean;
  disabled?: boolean;
  label?: string;
}) {
  const signedIn = useSignedIn();
  const router = useRouter();
  const portalOpened = useRef(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    function restore() {
      if (portalOpened.current) {
        setPending(false);
        portalOpened.current = false;
        router.refresh();
      }
    }

    function restorePage() {
      setPending(false);
      restore();
    }

    window.addEventListener("pageshow", restorePage);
    window.addEventListener("focus", restore);

    return () => {
      window.removeEventListener("pageshow", restorePage);
      window.removeEventListener("focus", restore);
    };
  }, [router]);

  async function open() {
    if (!signedIn) {
      window.location.assign(`/sign-in?plan=${plan ?? "starter"}`);
      return;
    }

    const portalTab = window.open("about:blank", "_blank");

    if (!portalTab) {
      toast.error("Allow pop-ups to open billing.");
      return;
    }

    portalTab.opener = null;

    setPending(true);

    const result = await tryCatch(
      clientRequest<{ url: string }>(
        manage ? "/api/billing/portal" : "/api/billing/checkout",
        "POST",
        manage ? undefined : { plan }
      )
    );

    setPending(false);

    if (result.error) {
      portalTab.close();
      toast.error(result.error.message);
      return;
    }

    if (portalTab.closed) {
      toast.error("The billing tab was closed. Please try again.");
      return;
    }

    portalOpened.current = true;
    portalTab.location.replace(result.data.url);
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
        : label
          ? label
          : manage
            ? "Manage subscription"
            : disabled
              ? "Current plan"
              : `Choose ${plan === "pro" ? "Pro" : "Starter"}`}
    </Button>
  );
}
