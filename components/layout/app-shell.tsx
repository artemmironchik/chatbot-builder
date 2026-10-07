import {
  BookOpenIcon,
  Code2Icon,
  LayoutDashboardIcon,
  MessageSquareTextIcon,
  Settings2Icon,
} from "lucide-react";
import Link from "next/link";
import type { PropsWithChildren } from "react";

import { SignOutButton } from "~/components/auth/sign-out-button";

import type { BotRow } from "~/types/database";

const navigation = [
  { icon: LayoutDashboardIcon, label: "Overview", path: "" },
  { icon: BookOpenIcon, label: "Knowledge", path: "/knowledge" },
  { icon: MessageSquareTextIcon, label: "Playground", path: "/playground" },
  { icon: Code2Icon, label: "Install widget", path: "/install" },
  { icon: Settings2Icon, label: "Settings", path: "/settings" },
] as const;

type AppShellProps = PropsWithChildren<{
  bot: Pick<BotRow, "id" | "name"> | null;
  email: string;
}>;

export function AppShell({ bot, children, email }: AppShellProps) {
  return (
    <div className="container flex-1 py-5 sm:py-8">
      <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:h-[calc(100svh-8rem)]">
          <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-stretch">
            <div className="flex min-w-0 flex-col gap-1">
              <Link className="font-semibold text-foreground" href="/app">
                Answerly
              </Link>
              <p className="truncate text-muted-foreground text-xs">
                {bot?.name ?? "Your workspace"}
              </p>
            </div>
            <SignOutButton />
          </div>
          <nav
            aria-label="Workspace"
            className="flex gap-1 overflow-x-auto lg:flex-col"
          >
            {navigation.map(({ icon: Icon, label, path }) => {
              const href = path
                ? bot
                  ? `/app/${bot.id}${path}`
                  : "/app"
                : "/app";
              const disabled = Boolean(path) && !bot;

              return (
                <Link
                  aria-disabled={disabled}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-50"
                  href={href}
                  key={label}
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto hidden border-t pt-4 lg:block">
            <p className="truncate text-muted-foreground text-xs">{email}</p>
          </div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
