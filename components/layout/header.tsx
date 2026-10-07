"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "~/ui/button";

import { ROUTES } from "~/constants/routes";

const navItems = [
  { href: `${ROUTES.HOME}#how-it-works`, label: "How it works" },
  { href: `${ROUTES.HOME}#pricing`, label: "Pricing" },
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
          <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
          Answerly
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
          <Button
            render={<Link href={ROUTES.SIGN_IN} />}
            size="sm"
            variant="ghost"
          >
            Sign in
          </Button>
          <Button render={<Link href="/sign-up" />} size="sm">
            Start free
            <ArrowRightIcon />
          </Button>
        </div>
      </div>
    </header>
  );
}
