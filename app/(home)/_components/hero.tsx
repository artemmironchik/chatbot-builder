import {
  CheckIcon,
  CodeIcon,
  MessageCircleIcon,
  SparklesIcon,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import {
  AccountButton,
  FooterAccountLinks,
} from "~/components/auth/account-links";
import { PricingCards } from "~/components/billing/pricing-cards";
import { DemoChat } from "~/components/chat/demo-chat";
import { LandingProductDemo } from "~/components/landing-product-demo";
import { Brand } from "~/components/layout/brand";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { ROUTES } from "~/constants/routes";

import { env } from "~/env";

const workflow = [
  {
    description:
      "Upload the PDFs and text files your team already keeps up to date.",
    number: "01",
    title: "Add your knowledge",
  },
  {
    description:
      "Try real questions and see which source supports each answer.",
    number: "02",
    title: "Test every answer",
  },
  {
    description: "Copy one small snippet to add the chat to your website.",
    number: "03",
    title: "Put it on your site",
  },
] as const;

export function Hero() {
  return (
    <main className="container flex flex-1 flex-col gap-24 py-10 sm:gap-28 sm:py-16">
      <section
        className={
          env.DEMO_VIDEO_URL
            ? "grid items-center gap-12 lg:grid-cols-2"
            : "flex flex-col items-start gap-12"
        }
      >
        <div className="flex flex-col items-start gap-6">
          <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 font-medium text-muted-foreground text-xs">
            <SparklesIcon
              aria-hidden="true"
              className="size-3.5 text-primary"
            />
            A helpful chatbot, built from your own knowledge
          </div>
          <div className="flex flex-col gap-4">
            <h1 className="max-w-2xl font-heading font-semibold text-4xl tracking-tight sm:text-5xl lg:text-6xl">
              Answers from your docs.{" "}
              <span className="text-primary">Ready for your website.</span>
            </h1>
            <p className="max-w-xl text-balance text-lg text-muted-foreground">
              Turn your company files into clear, source-backed answers for your
              customers, any time of day.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <AccountButton size="lg" />
            <Button
              render={<Link href="#how-it-works" />}
              size="lg"
              variant="outline"
            >
              How it works
            </Button>
          </div>
          <p className="text-muted-foreground text-sm">
            No card required · Keep control of your company knowledge
          </p>
        </div>
        <LandingProductDemo />
      </section>

      <Suspense fallback={null}>
        <DemoChat />
      </Suspense>
      <section
        aria-labelledby="how-it-works-heading"
        className="flex flex-col gap-8"
        id="how-it-works"
      >
        <div className="max-w-2xl">
          <p className="font-medium text-primary text-xs uppercase tracking-wide">
            How it works
          </p>
          <h2
            className="mt-3 font-heading font-semibold text-3xl tracking-tight sm:text-4xl"
            id="how-it-works-heading"
          >
            From company files to helpful answers in three steps.
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {workflow.map((item) => (
            <Card className="gap-4 p-5 sm:p-6" key={item.number}>
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 font-medium font-mono text-primary text-sm">
                {item.number}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-6">
                  {item.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground text-sm">
          <span className="inline-flex items-center gap-2">
            <CheckIcon
              aria-hidden="true"
              className="size-4 text-success-foreground"
            />
            PDF, TXT, and Markdown
          </span>
          <span className="inline-flex items-center gap-2">
            <MessageCircleIcon
              aria-hidden="true"
              className="size-4 text-success-foreground"
            />
            Answers cite their sources
          </span>
          <span className="inline-flex items-center gap-2">
            <CodeIcon
              aria-hidden="true"
              className="size-4 text-success-foreground"
            />
            One snippet to install
          </span>
        </div>
      </section>

      <section
        aria-labelledby="pricing-heading"
        className="flex flex-col gap-8"
        id="pricing"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-medium text-primary text-xs uppercase tracking-wide">
            Pricing
          </p>
          <h2
            className="mt-3 font-heading font-semibold text-3xl tracking-tight sm:text-4xl"
            id="pricing-heading"
          >
            Start free. Upgrade when you’re ready.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Try the complete build-and-embed workflow on the free plan.
          </p>
        </div>
        <PricingCards />
      </section>

      <footer className="flex flex-col gap-8 border-t pt-8 text-sm">
        <div className="grid gap-8 sm:grid-cols-[1fr_auto_auto] sm:gap-16">
          <div className="flex flex-col items-start gap-3">
            <Link
              className="inline-flex items-center gap-2 font-semibold text-foreground"
              href={ROUTES.HOME}
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-primary"
              />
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
              href="#how-it-works"
            >
              How it works
            </Link>
            <Link
              className="text-muted-foreground hover:text-foreground"
              href="#pricing"
            >
              Pricing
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
    </main>
  );
}
