import { type PropsWithChildren, Suspense } from "react";

import { AppShell } from "~/components/layout/app-shell";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { getBillingAccount } from "~/lib/billing/account";
import { requireUser } from "~/lib/supabase/auth";

export default function ProductLayout({ children }: PropsWithChildren) {
  return (
    <Suspense fallback={<WorkspaceLoading className="min-h-svh" />}>
      <WorkspaceShell>{children}</WorkspaceShell>
    </Suspense>
  );
}

async function WorkspaceShell({ children }: PropsWithChildren) {
  const user = await requireUser();
  const { plan } = await getBillingAccount(user.supabase, user.id);
  const { data } = await user.supabase
    .from("bots")
    .select("id,name,is_public")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true });

  const { data: documents } = await user.supabase
    .from("documents")
    .select("bot_id")
    .eq("owner_id", user.id)
    .eq("status", "ready");

  const bots = (data ?? []).map((bot) => ({
    ...bot,
    hasKnowledge: (documents ?? []).some(
      (document) => document.bot_id === bot.id
    ),
  }));

  return (
    <AppShell
      botLimit={plan.bots}
      bots={bots}
      email={user.email}
      name={user.name}
    >
      {children}
    </AppShell>
  );
}
