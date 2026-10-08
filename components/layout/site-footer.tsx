import Link from "next/link";

import { FooterAccountLinks } from "~/components/auth/account-links";
import { Brand } from "~/components/layout/brand";

export function SiteFooter() {
  return (
    <footer className="container flex flex-col gap-8 border-t py-8 text-sm">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto] lg:gap-16">
        <div className="flex flex-col items-start gap-3">
          <Link
            className="inline-flex items-center gap-2 font-semibold text-foreground"
            href="/"
          >
            <Brand />
          </Link>
          <p className="max-w-xs text-muted-foreground leading-6">
            Helpful answers for your customers, grounded in your company
            knowledge.
          </p>
        </div>
        <nav aria-label="Product" className="flex flex-col items-start gap-3">
          <p className="font-medium">Product</p>
          <Link
            className="text-muted-foreground hover:text-foreground"
            href="/#how-it-works"
          >
            How it works
          </Link>
          <Link
            className="text-muted-foreground hover:text-foreground"
            href="/#pricing"
          >
            Pricing
          </Link>
          <Link
            className="text-muted-foreground hover:text-foreground"
            href="/faq"
          >
            FAQ
          </Link>
        </nav>
        <nav aria-label="Legal" className="flex flex-col items-start gap-3">
          <p className="font-medium">Legal</p>
          <Link
            className="text-muted-foreground hover:text-foreground"
            href="/privacy-policy"
          >
            Privacy Policy
          </Link>
          <Link
            className="text-muted-foreground hover:text-foreground"
            href="/terms-of-service"
          >
            Terms of Service
          </Link>
        </nav>
        <nav aria-label="Account" className="flex flex-col items-start gap-3">
          <p className="font-medium">Get started</p>
          <FooterAccountLinks />
        </nav>
      </div>
      <p className="border-t pt-5 text-muted-foreground text-xs">
        © 2026 Askumo. All rights reserved.
      </p>
    </footer>
  );
}
