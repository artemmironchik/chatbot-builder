import { type PropsWithChildren, Suspense } from "react";

import { AppShell } from "~/components/layout/app-shell";

import { requireUser } from "~/lib/supabase/auth";

export default function ProductLayout({ children }: PropsWithChildren) {
  return (
    <Suspense
      fallback={
        <div className="container flex-1 py-8">
          <p aria-live="polite" className="text-muted-foreground text-sm">
            Loading workspace…
          </p>
        </div>
      }
    >
      <WorkspaceShell>{children}</WorkspaceShell>
    </Suspense>
  );
}

async function WorkspaceShell({ children }: PropsWithChildren) {
  const user = await requireUser();
  const { data } = await user.supabase
    .from("bots")
    .select("id,name")
    .order("created_at", { ascending: true })
    .limit(1);

  return (
    <AppShell bot={data?.[0] ?? null} email={user.email} name={user.name}>
      {children}
    </AppShell>
  );
}
