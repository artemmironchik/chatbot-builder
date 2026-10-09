import type { PropsWithChildren } from "react";

import type { WorkspaceBot } from "~/components/layout/onboarding-steps";
import { WorkspaceNavigation } from "~/components/layout/workspace-navigation";

type AppShellProps = PropsWithChildren<{
  bots: WorkspaceBot[];
  botLimit: number;
  email: string;
  name: string;
}>;

export function AppShell({
  botLimit,
  bots,
  children,
  email,
  name,
}: AppShellProps) {
  return (
    <div className="container flex min-h-svh flex-1 flex-col py-5 sm:py-8">
      <div className="grid flex-1 grid-rows-[auto_1fr] gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-1 lg:gap-8">
        <WorkspaceNavigation
          botLimit={botLimit}
          bots={bots}
          email={email}
          name={name}
        />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
