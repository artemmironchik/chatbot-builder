import { BotIcon, FileTextIcon, MessageCircleIcon } from "lucide-react";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";

import { BotList } from "~/components/dashboard/bot-list";
import { CreateBotDialog } from "~/components/dashboard/create-bot-dialog";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { Card } from "~/ui/card";

import { getBillingAccount } from "~/lib/billing/account";
import { requireUser } from "~/lib/supabase/auth";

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

  const { plan } = await getBillingAccount(user.supabase, user.id);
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
        <div className="flex flex-wrap items-center gap-3">
          <Link
            className="rounded-full border bg-card px-3 py-1.5 font-medium text-sm transition-colors hover:border-primary"
            href="/dashboard/billing"
          >
            {plan.name} plan
          </Link>
          <CreateBotDialog
            atLimit={(bots?.length ?? 0) >= plan.bots}
            canUpgrade={plan.bots < 3}
          />
        </div>
      </header>

      <section aria-label="Plan usage" className="grid gap-3 sm:grid-cols-3">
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
      <BotList bots={bots ?? []} />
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
