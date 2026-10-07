import type { PropsWithChildren } from "react";

import { AppShell } from "~/components/layout/app-shell";

import { requireUser } from "~/lib/supabase/auth";

export default async function ProductLayout({ children }: PropsWithChildren) {
  const user = await requireUser();
  const { data } = await user.supabase
    .from("bots")
    .select("id,name")
    .order("created_at", { ascending: true })
    .limit(1);

  return (
    <AppShell bot={data?.[0] ?? null} email={user.email}>
      {children}
    </AppShell>
  );
}
