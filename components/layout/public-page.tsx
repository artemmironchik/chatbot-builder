import Link from "next/link";
import type { PropsWithChildren } from "react";

import { SiteFooter } from "~/components/layout/site-footer";

export function PublicPage({
  children,
  title,
  description,
  eyebrow,
}: PropsWithChildren<{ title: string; description: string; eyebrow: string }>) {
  return (
    <>
      <main className="container flex-1 py-10 sm:py-16">
        <div className="mx-auto flex max-w-5xl flex-col gap-10 sm:gap-12">
          <header className="flex max-w-3xl flex-col gap-4">
            <Link
              className="self-start text-muted-foreground text-sm hover:text-foreground"
              href="/"
            >
              ← Back to Askumo
            </Link>
            <p className="font-medium text-primary text-xs uppercase tracking-wide">
              {eyebrow}
            </p>
            <h1 className="font-heading font-semibold text-4xl tracking-tight sm:text-5xl">
              {title}
            </h1>
            <p className="text-base text-muted-foreground leading-7 sm:text-lg">
              {description}
            </p>
          </header>
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
