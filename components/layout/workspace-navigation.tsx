"use client";

import {
  BookOpenIcon,
  Code2Icon,
  CreditCardIcon,
  LayoutDashboardIcon,
  MenuIcon,
  MessageSquareTextIcon,
  Settings2Icon,
  ThumbsUpIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { SignOutButton } from "~/components/auth/sign-out-button";
import { Brand } from "~/components/layout/brand";

import { Button } from "~/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/ui/sheet";

import { cn } from "~/lib/cn";

import type { BotRow } from "~/types/database";

import { ROUTES } from "~/constants/routes";

const navigation = [
  { icon: LayoutDashboardIcon, label: "Overview", path: "" },
  { icon: BookOpenIcon, label: "Knowledge", path: "/knowledge" },
  { icon: MessageSquareTextIcon, label: "Playground", path: "/playground" },
  { icon: ThumbsUpIcon, label: "Feedback", path: "/feedback" },
  { icon: Code2Icon, label: "Install widget", path: "/install" },
  { icon: Settings2Icon, label: "Settings", path: "/settings" },
  { icon: CreditCardIcon, label: "Plan and billing", path: "/billing" },
] as const;

type WorkspaceNavigationProps = {
  bots: Pick<BotRow, "id" | "name">[];
  email: string;
  name: string;
};

export function WorkspaceNavigation({
  bots,
  email,
  name,
}: WorkspaceNavigationProps) {
  const pathname = usePathname();
  const bot =
    bots.find((item) => pathname.startsWith(`/dashboard/${item.id}`)) ??
    bots[0] ??
    null;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <div className="flex min-w-0 flex-col gap-1">
          <Link
            className="font-semibold text-foreground"
            href={ROUTES.DASHBOARD}
          >
            <Brand />
          </Link>
        </div>
        <Sheet onOpenChange={setMobileMenuOpen} open={mobileMenuOpen}>
          <SheetTrigger
            render={
              <Button
                aria-label="Open workspace menu"
                className="size-10"
                size="sm"
                variant="outline"
              />
            }
          >
            <MenuIcon aria-hidden="true" className="size-5" />
          </SheetTrigger>
          <SheetContent
            className="max-w-[18rem] gap-0 p-0 motion-reduce:transition-none"
            side="left"
          >
            <SheetHeader className="border-b pe-12 text-left">
              <SheetTitle>
                <Brand />
              </SheetTitle>
              <SheetDescription className="sr-only">
                Workspace navigation and account
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
              <WorkspaceLinks
                bot={bot}
                onNavigate={() => setMobileMenuOpen(false)}
                pathname={pathname}
              />
            </div>
            <div className="shrink-0 border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <AccountProfile email={email} name={name} />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <aside className="hidden flex-col gap-5 lg:sticky lg:top-8 lg:flex lg:h-[calc(100svh-4rem)]">
        <div className="flex flex-col gap-1">
          <Link
            className="font-semibold text-foreground"
            href={ROUTES.DASHBOARD}
          >
            <Brand />
          </Link>
        </div>
        <WorkspaceLinks bot={bot} pathname={pathname} />
        <div className="mt-auto border-t pt-4">
          <AccountProfile compact email={email} name={name} />
        </div>
      </aside>
    </>
  );
}

function WorkspaceLinks({
  bot,
  onNavigate,
  pathname,
}: {
  bot: Pick<BotRow, "id" | "name"> | null;
  onNavigate?: () => void;
  pathname: string;
}) {
  return (
    <nav aria-label="Workspace" className="flex flex-col gap-1">
      {navigation.map(({ icon: Icon, label, path }) => {
        const href =
          path === "/billing"
            ? "/dashboard/billing"
            : path && bot
              ? `${ROUTES.DASHBOARD}/${bot.id}${path}`
              : ROUTES.DASHBOARD;
        const disabled = Boolean(path) && path !== "/billing" && !bot;
        const active =
          !disabled &&
          (path
            ? pathname === href || pathname.startsWith(`${href}/`)
            : pathname === ROUTES.DASHBOARD ||
              (bot !== null && pathname === `${ROUTES.DASHBOARD}/${bot.id}`));

        return (
          <Link
            aria-current={active ? "page" : undefined}
            aria-disabled={disabled}
            className={cn(
              "inline-flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
              active
                ? "font-medium text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
              "aria-disabled:pointer-events-none aria-disabled:opacity-50"
            )}
            href={href}
            key={label}
            onClick={onNavigate}
            tabIndex={disabled ? -1 : undefined}
          >
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function AccountProfile({
  compact = false,
  email,
  name,
}: {
  compact?: boolean;
  email: string;
  name: string;
}) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-medium text-primary text-xs"
      >
        {initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground text-sm">{name}</p>
        <p className="truncate text-muted-foreground text-xs">{email}</p>
      </div>
      <SignOutButton compact={compact} />
    </div>
  );
}
