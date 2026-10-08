"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "~/ui/button";
import { toast } from "~/ui/toast-helpers";

import { clientRequest } from "~/lib/client-request";

import { tryCatch } from "~/utils/try-catch";

export function CheckoutResult({
  sessionId,
  refresh = false,
  canceled = false,
}: {
  sessionId?: string;
  refresh?: boolean;
  canceled?: boolean;
}) {
  const [attempt, setAttempt] = useState(0);

  return (
    <CheckoutConfirmation
      canceled={canceled}
      key={attempt}
      onRetry={() => setAttempt(attempt + 1)}
      refresh={refresh}
      sessionId={sessionId}
    />
  );
}

function CheckoutConfirmation({
  sessionId,
  refresh,
  canceled,
  onRetry,
}: {
  sessionId?: string;
  refresh: boolean;
  canceled: boolean;
  onRetry: () => void;
}) {
  const router = useRouter();
  const [state, setState] = useState<"pending" | "success" | "error">(
    "pending"
  );

  useEffect(() => {
    if (!(sessionId || refresh)) return;

    let canceledRequest = false;
    setState("pending");

    tryCatch(clientRequest("/api/billing/confirm", "POST", { sessionId })).then(
      (result) => {
        if (canceledRequest) return;

        if (result.error) {
          setState("error");
          toast.error(result.error.message);
        } else {
          setState("success");
          router.replace("/dashboard/billing");
          router.refresh();
          toast.success(
            sessionId ? "Your subscription is active" : "Subscription updated",
            { duration: 3000 }
          );
        }
      }
    );

    return () => {
      canceledRequest = true;
    };
  }, [sessionId, refresh, router]);

  if (canceled)
    return (
      <p className="rounded-xl border p-4 text-muted-foreground text-sm">
        Checkout canceled. Your current plan is unchanged.
      </p>
    );

  if (!(sessionId || refresh)) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border p-4">
      <p className="text-sm" role="status">
        {state === "pending"
          ? "Confirming your subscription…"
          : state === "error"
            ? "We could not confirm your subscription yet."
            : "Subscription updated."}
      </p>
      {state === "error" ? (
        <Button onClick={onRetry} size="sm" variant="outline">
          Try again
        </Button>
      ) : null}
    </div>
  );
}
