import {
  ArrowRightIcon,
  BotIcon,
  FileTextIcon,
  MessageCircleIcon,
} from "lucide-react";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";

import { CreateBotForm } from "~/components/dashboard/create-bot-form";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { getBillingAccount } from "~/lib/billing/account";
import { requireUser } from "~/lib/supabase/auth";

import { ROUTES } from "~/constants/routes";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <WorkspaceLoading
          className="min-h-[calc(100svh-4rem)]"
          label="Loading workspace…"
        />
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await requireUser();
  const { data: bots, error } = await user.supabase
    .from("bots")
    .select("id,name,description,is_public,created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <Card className="gap-3 p-6">
        <h1 className="font-heading font-semibold text-2xl">
          Workspace unavailable
        </h1>
        <p className="text-muted-foreground text-sm leading-6">
          Check that the database migration has been applied to your Supabase
          project, then reload this page.
        </p>
      </Card>
    );
  }

  const bot = bots?.[0];
  const { plan, planId } = await getBillingAccount(user.supabase, user.id);
  const { count: documentCount } = await user.supabase
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", user.id);

  const periodStart = `${new Date().toISOString().slice(0, 7)}-01`;
  const { data: usage } = await user.supabase
    .from("monthly_usage")
    .select("question_count")
    .eq("owner_id", user.id)
    .eq("period_start", periodStart)
    .maybeSingle();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="font-medium text-primary text-xs uppercase tracking-wide">
            Workspace
          </p>
          <h1 className="font-heading font-semibold text-3xl tracking-tight">
            Your chatbot workspace
          </h1>
          <p className="max-w-2xl text-muted-foreground text-sm leading-6">
            Add your company knowledge, try customer questions, then put the
            assistant on your website.
          </p>
        </div>
        <span className="rounded-full border bg-card px-3 py-1.5 font-medium text-sm">
          {plan.name} plan
        </span>
      </header>

      {bot ? (
        <>
          <section
            aria-label="Plan usage"
            className="grid gap-3 sm:grid-cols-3"
          >
            <UsageCard
              icon={<BotIcon aria-hidden="true" className="size-4" />}
              label="Chatbots"
              value={`${bots?.length ?? 0} / ${plan.bots}`}
            />
            <UsageCard
              icon={<FileTextIcon aria-hidden="true" className="size-4" />}
              label="Knowledge files"
              value={`${documentCount ?? 0} / ${plan.files}`}
            />
            <UsageCard
              icon={<MessageCircleIcon aria-hidden="true" className="size-4" />}
              label="Questions this month"
              value={`${usage?.question_count ?? 0} / ${plan.questions}`}
            />
          </section>
          <div className="grid gap-4">
            {bots?.map((bot) => (
              <Card
                className="gap-5 p-6 sm:flex-row sm:items-center sm:justify-between"
                key={bot.id}
              >
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-xl">{bot.name}</h2>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground text-xs">
                      {bot.is_public ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm leading-6">
                    {bot.description || "Add a short description in settings."}
                  </p>
                </div>
                <Button
                  render={<Link href={`${ROUTES.DASHBOARD}/${bot.id}`} />}
                >
                  Open chatbot
                  <ArrowRightIcon />
                </Button>
              </Card>
            ))}
          </div>
          <section className="grid gap-4 md:grid-cols-2">
            <QuickStartCard
              description={`Add up to ${plan.files} PDFs or text files and see their processing status.`}
              href={`${ROUTES.DASHBOARD}/${bot.id}/knowledge`}
              label="Add knowledge"
              number="01"
            />
            <QuickStartCard
              description="Ask questions against your company documents and check their sources."
              href={`${ROUTES.DASHBOARD}/${bot.id}/playground`}
              label="Try a question"
              number="02"
            />
          </section>
        </>
      ) : (
        <Card className="gap-6 p-6 sm:p-8">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BotIcon aria-hidden="true" className="size-6" />
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-heading font-semibold text-2xl">
              Create your first chatbot
            </h2>
            <p className="max-w-2xl text-muted-foreground text-sm leading-6">
              Add private knowledge, try real questions, and publish when ready.
            </p>
          </div>
          <CreateBotForm />
        </Card>
      )}
      {bot && (bots?.length ?? 0) < plan.bots ? (
        <Card className="gap-4 p-6">
          <h2 className="font-semibold text-xl">Create another chatbot</h2>
          <CreateBotForm />
        </Card>
      ) : bot && planId !== "pro" ? (
        <Button
          className="self-start"
          render={<Link href="/dashboard/billing" />}
          variant="outline"
        >
          Upgrade for more chatbots
        </Button>
      ) : null}
    </div>
  );
}

function UsageCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card className="gap-3 p-5">
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        {icon}
        {label}
      </div>
      <p className="font-heading font-semibold text-2xl tabular-nums">
        {value}
      </p>
    </Card>
  );
}

function QuickStartCard({
  description,
  href,
  label,
  number,
}: {
  description: string;
  href: string;
  label: string;
  number: string;
}) {
  return (
    <Link className="group block" href={href}>
      <Card className="h-full gap-4 p-5 transition-colors group-hover:border-primary/40 sm:p-6">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 font-medium font-mono text-primary text-sm">
          {number}
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold text-lg">{label}</h2>
          <p className="text-muted-foreground text-sm leading-6">
            {description}
          </p>
        </div>
      </Card>
    </Link>
  );
}
