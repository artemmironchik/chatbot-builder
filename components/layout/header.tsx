"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "~/ui/button";
import { ThemeToggle } from "~/ui/theme-toggle";

import { ROUTES } from "~/constants/routes";

const navItems = [
  { href: ROUTES.HOME, label: "Home" },
  { href: ROUTES.SHOWCASE, label: "Showcase" },
] as const;

export function Header() {
  const pathname = usePathname();
  if (pathname.startsWith(ROUTES.SHOWCASE)) return null;

  return (
    <header className="sticky top-0 z-40 border-border/90 border-b bg-background/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link
          className="inline-flex items-center gap-2 font-semibold text-foreground text-sm"
          href={ROUTES.HOME}
        >
          <span className="size-2 rounded-full bg-primary" />
          Template
        </Link>

        <div className="flex items-center gap-3">
          <nav className="flex items-center gap-2">
            {navItems.map((item) => (
              <Button
                key={item.href}
                render={<Link href={item.href} />}
                size="sm"
                variant={item.href === ROUTES.SHOWCASE ? "outline" : "ghost"}
              >
                {item.label}
              </Button>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
