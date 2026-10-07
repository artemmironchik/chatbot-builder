import type { PropsWithChildren } from "react";

import { WorkspaceNavigation } from "~/components/layout/workspace-navigation";
import type { BotRow } from "~/types/database";

type AppShellProps = PropsWithChildren<{
  bot: Pick<BotRow, "id" | "name"> | null;
  email: string;
  name: string;
}>;

export function AppShell({ bot, children, email, name }: AppShellProps) {
  return (
    <div className="container flex-1 py-5 sm:py-8">
      <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        <WorkspaceNavigation bot={bot} email={email} name={name} />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
