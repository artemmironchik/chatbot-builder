import { type PropsWithChildren, Suspense } from "react";

import { AppShell } from "~/components/layout/app-shell";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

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
  const { data } = await user.supabase
    .from("bots")
    .select("id,name")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1);

  return (
    <AppShell bot={data?.[0] ?? null} email={user.email} name={user.name}>
      {children}
    </AppShell>
  );
}
