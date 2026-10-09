import {
  BookOpenIcon,
  CheckIcon,
  CodeIcon,
  MessageCircleIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  ThumbsUpIcon,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { AccountButton } from "~/components/auth/account-links";
import { PricingCards } from "~/components/billing/pricing-cards";
import { DemoChat } from "~/components/chat/demo-chat";
import { LandingProductDemo } from "~/components/landing-product-demo";
import { SiteFooter } from "~/components/layout/site-footer";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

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

const capabilities = [
  {
    icon: BookOpenIcon,
    title: "Keep knowledge organized",
    description:
      "Upload, preview, and search company files in one place. Update a policy once and give the assistant a better source to answer from.",
    detail: "Searchable sources · Private originals",
  },
  {
    icon: MessageCircleIcon,
    title: "Test before you go live",
    description:
      "Use Playground to try real customer conversations, check source citations, and fine-tune the assistant before publishing.",
    detail: "Streamed answers · Conversation context",
  },
  {
    icon: ThumbsUpIcon,
    title: "Turn feedback into better answers",
    description:
      "See which responses helped and which missed the mark. Review notes, improve the knowledge, and retest the question.",
    detail: "Helpful ratings · Review and retest",
  },
  {
    icon: SlidersHorizontalIcon,
    title: "Build an assistant that fits",
    description:
      "Set the welcome message, tone, colors, and suggested questions. Publish the widget on a website, with voice input on paid plans.",
    detail: "Custom appearance · Up to 3 bots on Pro",
  },
] as const;

export function Hero() {
  return (
    <>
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
                Manage company knowledge, test customer conversations, and
                improve answers from feedback. Then bring the assistant to your
                website.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <AccountButton size="lg" />
              <Button
                render={<Link href="#features" />}
                size="lg"
                variant="outline"
              >
                Explore features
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
          aria-labelledby="features-heading"
          className="flex scroll-mt-24 flex-col gap-8"
          id="features"
        >
          <div className="max-w-2xl">
            <p className="font-medium text-primary text-xs uppercase tracking-wide">
              Your support workspace
            </p>
            <h2
              className="mt-3 font-heading font-semibold text-3xl tracking-tight sm:text-4xl"
              id="features-heading"
            >
              Build confidence in every answer.
            </h2>
            <p className="mt-4 text-muted-foreground leading-7">
              Keep the knowledge, testing, and feedback together so every
              customer conversation can help you improve.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {capabilities.map(({ icon: Icon, title, description, detail }) => (
              <Card className="gap-5 p-6 sm:p-8" key={title}>
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="flex flex-col gap-3">
                  <h3 className="font-semibold text-xl">{title}</h3>
                  <p className="max-w-xl text-muted-foreground text-sm leading-7">
                    {description}
                  </p>
                </div>
                <p className="mt-auto border-t pt-4 font-medium text-primary text-xs">
                  {detail}
                </p>
              </Card>
            ))}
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
      </main>
      <SiteFooter />
    </>
  );
}
