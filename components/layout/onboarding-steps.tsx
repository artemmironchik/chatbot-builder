"use client";

import { CheckIcon, CircleIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { BotRow } from "~/types/database";

export type WorkspaceBot = Pick<BotRow, "id" | "name" | "is_public"> & {
  hasKnowledge: boolean;
};

export function OnboardingSteps({
  bot,
  onNavigate,
}: {
  bot: WorkspaceBot | null;
  onNavigate?: () => void;
}) {
  const [tested, setTested] = useState(false);

  useEffect(() => {
    function sync() {
      try {
        setTested(
          Boolean(bot && localStorage.getItem(`askumo-tested-${bot.id}`))
        );
      } catch {
        setTested(false);
      }
    }

    sync();
    window.addEventListener("askumo-onboarding", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("askumo-onboarding", sync);
      window.removeEventListener("storage", sync);
    };
  }, [bot]);

  const base = bot ? `/dashboard/${bot.id}` : "/dashboard";
  const steps = [
    { label: "Create a chatbot", done: Boolean(bot), href: "/dashboard" },
    {
      label: "Upload knowledge",
      done: Boolean(bot?.hasKnowledge),
      href: `${base}/knowledge`,
    },
    { label: "Try a question", done: tested, href: `${base}/playground` },
    {
      label: "Publish the widget",
      done: Boolean(bot?.is_public),
      href: `${base}/install`,
    },
  ];

  return (
    <section
      aria-label="Getting started"
      className="flex flex-col gap-3 rounded-xl border p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-medium text-sm">Getting started</h2>
        <span className="text-muted-foreground text-xs">
          {steps.filter((step) => step.done).length}/4
        </span>
      </div>
      <ol className="flex flex-col gap-2">
        {steps.map((step, index) => (
          <li key={step.label}>
            <Link
              aria-disabled={!bot && index > 0}
              className="flex items-center gap-2 text-muted-foreground text-xs transition-colors hover:text-primary aria-disabled:pointer-events-none aria-disabled:opacity-50"
              href={step.href}
              onClick={onNavigate}
              tabIndex={!bot && index > 0 ? -1 : undefined}
            >
              {step.done ? (
                <CheckIcon
                  aria-label="Complete"
                  className="size-3.5 text-primary"
                />
              ) : (
                <CircleIcon aria-hidden="true" className="size-3.5" />
              )}
              {step.label}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
