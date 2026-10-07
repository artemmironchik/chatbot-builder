"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  Marquee,
  MarqueeContent,
  MarqueeEdge,
  MarqueeItem,
} from "~/ui/marquee";

const tricks = [
  {
    description:
      "A kickflip is a trick where you kick the board forward while jumping.",
    title: "Kickflip",
  },
  {
    description:
      "A heelflip is a trick where you flip the board backwards while jumping.",
    title: "Heelflip",
  },
  {
    description:
      "A tre flip is a trick where you flip the board sideways while jumping.",
    title: "Tre Flip",
  },
  {
    description: "A fs 540 is a trick where you spin frontside 540 degrees.",
    title: "FS 540",
  },
  {
    description: "A 360 degree varial mc twist performed mid-air.",
    title: "360 Varial McTwist",
  },
];

const testimonials = [
  {
    avatar: "AJ",
    content:
      "This component library has transformed our workflow. Quality is outstanding.",
    name: "Alex Johnson",
    role: "Frontend Developer",
  },
  {
    avatar: "SC",
    content: "Beautiful components that are easy to customize.",
    name: "Sarah Chen",
    role: "Design Lead",
  },
  {
    avatar: "MR",
    content: "The accessibility features saved us weeks of dev time.",
    name: "Michael Rodriguez",
    role: "Full Stack Engineer",
  },
  {
    avatar: "ED",
    content: "Team productivity increased significantly after adoption.",
    name: "Emily Davis",
    role: "Product Manager",
  },
  {
    avatar: "DK",
    content: "Clean, modern components with excellent TypeScript support.",
    name: "David Kim",
    role: "Senior Developer",
  },
];

const companies = [
  { abbr: "VC", name: "Vercel" },
  { abbr: "NX", name: "Next.js" },
  { abbr: "RE", name: "React" },
  { abbr: "TS", name: "TypeScript" },
  { abbr: "TW", name: "Tailwind" },
  { abbr: "GH", name: "GitHub" },
];

export function MarqueeSection() {
  return (
    <>
      <Variant title="Default">
        <Marquee aria-label="Skateboard tricks showcase" pauseOnHover>
          <MarqueeContent>
            {tricks.map((trick) => (
              <MarqueeItem
                className="flex w-64 flex-col gap-1 rounded-md border bg-card p-4 text-card-foreground shadow-sm"
                key={trick.title}
              >
                <div className="font-medium text-sm leading-tight">
                  {trick.title}
                </div>
                <span className="line-clamp-2 text-muted-foreground text-sm">
                  {trick.description}
                </span>
              </MarqueeItem>
            ))}
          </MarqueeContent>
          <MarqueeEdge side="left" />
          <MarqueeEdge side="right" />
        </Marquee>
      </Variant>

      <Variant title="Logos (Auto-fill)">
        <Marquee aria-label="Technology logos" autoFill>
          <MarqueeContent>
            {companies.map((company) => (
              <MarqueeItem key={company.name}>
                <div className="flex size-16 items-center justify-center rounded-full bg-accent font-semibold text-sm">
                  {company.abbr}
                  <span className="sr-only">{company.name}</span>
                </div>
              </MarqueeItem>
            ))}
          </MarqueeContent>
          <MarqueeEdge side="left" />
          <MarqueeEdge side="right" />
        </Marquee>
      </Variant>

      <Variant title="Reverse">
        <Marquee aria-label="Testimonials" pauseOnHover reverse>
          <MarqueeContent>
            {testimonials.map((t) => (
              <MarqueeItem
                className="flex w-72 flex-col gap-2 rounded-md border bg-card p-4 shadow-sm"
                key={t.name}
              >
                <p className="text-sm">{t.content}</p>
                <div className="flex items-center gap-2">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent font-medium text-xs">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-sm leading-none">{t.name}</p>
                    <p className="text-muted-foreground text-xs">{t.role}</p>
                  </div>
                </div>
              </MarqueeItem>
            ))}
          </MarqueeContent>
          <MarqueeEdge side="left" />
          <MarqueeEdge side="right" />
        </Marquee>
      </Variant>

      <Variant title="Vertical">
        <div className="flex justify-center">
          <Marquee
            aria-label="Vertical testimonials"
            className="h-64"
            pauseOnHover
            side="top"
          >
            <MarqueeContent>
              {testimonials.map((t) => (
                <MarqueeItem
                  className="flex w-64 flex-col gap-1 rounded-md border bg-card p-3 shadow-sm"
                  key={t.name}
                >
                  <p className="line-clamp-2 text-sm">{t.content}</p>
                  <p className="font-medium text-xs">{t.name}</p>
                </MarqueeItem>
              ))}
            </MarqueeContent>
            <MarqueeEdge side="top" />
            <MarqueeEdge side="bottom" />
          </Marquee>
        </div>
      </Variant>
    </>
  );
}
