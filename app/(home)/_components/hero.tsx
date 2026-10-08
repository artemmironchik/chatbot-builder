import {
  ArrowRightIcon,
  CheckIcon,
  CodeIcon,
  FileTextIcon,
  MessageCircleIcon,
  SparklesIcon,
} from "lucide-react";
import Link from "next/link";

import { Brand } from "~/components/layout/brand";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { ROUTES } from "~/constants/routes";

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

const freeFeatures = [
  "1 chatbot",
  "3 knowledge files",
  "100 questions each month",
  "Website chat widget",
] as const;

export function Hero() {
  return (
    <main className="container flex flex-1 flex-col gap-24 py-10 sm:gap-28 sm:py-16">
      <section className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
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
            <Button render={<Link href="/sign-up" />} size="lg">
              Start for free
              <ArrowRightIcon />
            </Button>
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

        <Card className="mx-auto w-full max-w-xl overflow-hidden p-0">
          <div className="flex items-center gap-3 border-b p-5">
            <div className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <SparklesIcon aria-hidden="true" className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm">Acme Support</p>
              <p className="text-muted-foreground text-xs">
                Usually replies instantly
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-muted-foreground text-xs">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-success"
              />
              Online
            </span>
          </div>
          <div
            aria-label="Sample chatbot conversation"
            className="flex flex-col gap-5 p-5 sm:p-6"
            role="group"
          >
            <p className="max-w-[88%] text-sm leading-6">
              Hi! Ask me about orders, returns, or shipping.
            </p>
            <div className="ml-auto max-w-[88%] rounded-2xl bg-muted px-4 py-3 text-sm leading-6">
              Where can I find the return policy?
            </div>
            <div className="max-w-[92%] rounded-2xl bg-primary/10 px-4 py-3 text-sm leading-6">
              Unused items can be returned within 30 days of delivery. Start a
              return from Account → Orders.
              <div className="mt-3 flex items-center gap-2 border-primary/15 border-t pt-3 text-muted-foreground text-xs">
                <FileTextIcon aria-hidden="true" className="size-3.5" />
                Source: Returns &amp; refunds.pdf
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border bg-background px-4 py-3 text-muted-foreground text-sm">
              <span className="min-w-0 flex-1">Ask a question…</span>
              <span
                aria-hidden="true"
                className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground"
              >
                ↑
              </span>
            </div>
            <p className="text-center text-muted-foreground text-xs">
              A preview of your customer chat
            </p>
          </div>
        </Card>
      </section>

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
        <div className="mx-auto grid w-full max-w-3xl gap-4 md:grid-cols-2">
          <Card className="flex flex-col gap-5 p-6">
            <div>
              <h3 className="font-semibold text-lg">Free</h3>
              <p className="mt-1 text-muted-foreground text-sm">
                For trying Askumo with your customers.
              </p>
            </div>
            <p className="font-semibold text-4xl">
              $0{" "}
              <span className="font-normal text-base text-muted-foreground">
                forever
              </span>
            </p>
            <ul className="flex flex-col gap-3 text-sm">
              {freeFeatures.map((feature) => (
                <li className="flex items-center gap-2" key={feature}>
                  <CheckIcon
                    aria-hidden="true"
                    className="size-4 text-success-foreground"
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              className="mt-auto"
              render={<Link href="/sign-up" />}
              variant="outline"
            >
              Start for free
            </Button>
          </Card>
          <Card className="flex flex-col gap-5 border-primary/30 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-lg">Pro</h3>
                <p className="mt-1 text-muted-foreground text-sm">
                  For growing support teams.
                </p>
              </div>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary text-xs">
                Planned
              </span>
            </div>
            <p className="font-semibold text-4xl">
              $19{" "}
              <span className="font-normal text-base text-muted-foreground">
                per month
              </span>
            </p>
            <ul className="flex flex-col gap-3 text-sm">
              <li className="flex items-center gap-2">
                <CheckIcon
                  aria-hidden="true"
                  className="size-4 text-success-foreground"
                />
                More knowledge files and questions
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon
                  aria-hidden="true"
                  className="size-4 text-success-foreground"
                />
                Remove Askumo branding
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon
                  aria-hidden="true"
                  className="size-4 text-success-foreground"
                />
                Everything in Free
              </li>
            </ul>
            <p className="mt-auto rounded-lg bg-muted px-3 py-2 text-muted-foreground text-xs">
              Checkout is not active yet. No payment details are collected.
            </p>
          </Card>
        </div>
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
            <Link
              className="text-muted-foreground hover:text-foreground"
              href="/sign-up"
            >
              Create an account
            </Link>
            <Link
              className="text-muted-foreground hover:text-foreground"
              href={ROUTES.SIGN_IN}
            >
              Sign in
            </Link>
          </nav>
        </div>
        <p className="border-t pt-5 text-muted-foreground text-xs">
          © 2026 Askumo. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
