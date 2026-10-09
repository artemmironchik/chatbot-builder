"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AccountButton, SignInLink } from "~/components/auth/account-links";
import { Brand } from "~/components/layout/brand";

import { Button } from "~/ui/button";

import { ROUTES } from "~/constants/routes";

const navItems = [
  { href: `${ROUTES.HOME}#features`, label: "Features" },
  { href: `${ROUTES.HOME}#how-it-works`, label: "How it works" },
  { href: `${ROUTES.HOME}#pricing`, label: "Pricing" },
  { href: "/faq", label: "FAQ" },
] as const;

export function Header() {
  const pathname = usePathname();
  if (
    pathname.startsWith(ROUTES.SHOWCASE) ||
    pathname.startsWith(ROUTES.DASHBOARD) ||
    pathname.startsWith("/widget")
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-border/90 border-b bg-background/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link
          className="inline-flex items-center gap-2 font-semibold text-foreground text-sm"
          href={ROUTES.HOME}
        >
          <Brand />
        </Link>

        <div className="flex items-center gap-3">
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-2 sm:flex"
          >
            {navItems.map((item) => (
              <Button
                key={item.href}
                render={<Link href={item.href} />}
                size="sm"
                variant="ghost"
              >
                {item.label}
              </Button>
            ))}
          </nav>
          <SignInLink />
          <AccountButton size="sm">Start free</AccountButton>
        </div>
      </div>
    </header>
  );
}
