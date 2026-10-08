import Link from "next/link";
import type { ReactNode } from "react";

export function LegalContent({
  sections,
}: {
  sections: { id: string; title: string; content: ReactNode }[];
}) {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
      <nav
        aria-label="On this page"
        className="flex flex-col gap-3 rounded-xl border p-4 lg:sticky lg:top-24"
      >
        <h2 className="font-medium text-sm">On this page</h2>
        {sections.map((section) => (
          <Link
            className="text-muted-foreground text-sm leading-6 hover:text-primary"
            href={`#${section.id}`}
            key={section.id}
          >
            {section.title}
          </Link>
        ))}
      </nav>
      <article className="flex min-w-0 flex-col gap-8">
        <p className="text-muted-foreground text-xs">
          Last updated: October 8, 2026
        </p>
        {sections.map((section) => (
          <section
            aria-labelledby={`${section.id}-title`}
            className="scroll-mt-24 border-b pb-8 last:border-b-0"
            id={section.id}
            key={section.id}
          >
            <h2
              className="mb-3 font-heading font-semibold text-xl"
              id={`${section.id}-title`}
            >
              {section.title}
            </h2>
            <div className="flex flex-col gap-3 text-muted-foreground text-sm leading-7 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:ps-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-5">
              {section.content}
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}
