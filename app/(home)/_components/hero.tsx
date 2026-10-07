import {
  ArrowRightIcon,
  LayoutTemplateIcon,
  PanelsTopLeftIcon,
  SparklesIcon,
} from "lucide-react";
import Link from "next/link";

import { Button } from "~/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/ui/card";

import { ROUTES } from "~/constants/routes";

const highlights = [
  {
    description: "Next.js 16, React 19, TypeScript 6, and Tailwind CSS v4.",
    icon: SparklesIcon,
    title: "Modern stack",
  },
  {
    description:
      "Base UI primitives and reusable components for product teams.",
    icon: LayoutTemplateIcon,
    title: "UI building blocks",
  },
  {
    description: "Browse working examples to bootstrap new screens faster.",
    icon: PanelsTopLeftIcon,
    title: "Showcase included",
  },
] as const;

export function Hero() {
  return (
    <main className="container flex flex-1 flex-col py-16">
      <section className="flex max-w-3xl flex-col gap-6 py-10 sm:py-16">
        <p className="font-medium text-primary text-xs uppercase tracking-wide">
          Starter
        </p>
        <div className="flex flex-col gap-4">
          <h1 className="max-w-2xl font-heading font-semibold text-4xl tracking-tight sm:text-5xl">
            A clean template for building thoughtful product experiences.
          </h1>
          <p className="max-w-2xl text-balance text-lg text-muted-foreground">
            Start with a practical app shell, a component showcase, and a small
            set of polished defaults you can extend into your own design system.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button render={<Link href={ROUTES.SHOWCASE} />} size="lg">
            Open showcase
            <ArrowRightIcon />
          </Button>
          <Button
            render={<Link href={ROUTES.HOME} />}
            size="lg"
            variant="outline"
          >
            Start from home
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {highlights.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardHeader>
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0 text-muted-foreground text-sm">
                This starter is designed to be easy to customize without losing
                structure, accessibility, or consistency.
              </CardContent>
            </Card>
          );
        })}
      </section>
    </main>
  );
}
