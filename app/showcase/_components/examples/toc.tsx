"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  Toc,
  type TocHighlight,
  TocIndicator,
  TocItem,
  TocList,
  type TocVariant,
  useTocFromHeadings,
} from "~/ui/toc";

const SECTIONS = [
  { depth: 2, id: "intro", title: "Introduction" },
  { depth: 2, id: "install", title: "Installation" },
  { depth: 3, id: "prereq", title: "Prerequisites" },
  { depth: 3, id: "env", title: "Environment" },
  { depth: 2, id: "usage", title: "Usage" },
  { depth: 3, id: "basic", title: "Basic" },
  { depth: 3, id: "nested", title: "Nested" },
  { depth: 4, id: "tokens", title: "Tokens" },
  { depth: 2, id: "api", title: "API" },
];

function TocDemoBox({
  variant,
  highlight,
}: {
  variant: TocVariant;
  highlight?: TocHighlight;
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const {
    items,
    ref: articleRef,
    scope,
  } = useTocFromHeadings({
    levels: [2, 3, 4],
  });

  return (
    <div
      className="grid grid-cols-[1fr_160px] gap-3 rounded-md border border-border"
      data-toc-ignore
    >
      <div className="h-64 overflow-y-auto p-3" ref={setContainer}>
        <div className="space-y-4" ref={articleRef}>
          {SECTIONS.map((s) => {
            const Tag = `h${s.depth}` as "h2" | "h3" | "h4";
            const size =
              s.depth === 2
                ? "text-base font-semibold"
                : s.depth === 3
                  ? "text-sm font-medium"
                  : "text-xs font-medium";
            return (
              <section key={s.id}>
                <Tag className={`scroll-mt-2 ${size}`} id={s.id}>
                  {s.title}
                </Tag>
                <p className="mt-1 text-muted-foreground text-xs leading-5">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce
                  id sapien vitae odio placerat euismod. Nullam consectetur nisi
                  a faucibus tempus.
                </p>
              </section>
            );
          })}
        </div>
      </div>

      <div className="h-64 overflow-y-auto border-border border-s p-3">
        <Toc
          highlight={highlight}
          items={items}
          offset={8}
          scope={scope}
          scrollContainer={container}
          variant={variant}
        >
          <TocList>
            <TocIndicator />
            {items.map((item, i) => (
              <TocItem
                depth={item.depth}
                key={`${i}-${item.id}`}
                value={item.id}
              >
                {item.title}
              </TocItem>
            ))}
          </TocList>
        </Toc>
      </div>
    </div>
  );
}

export function TocSection() {
  return (
    <>
      <Variant title="SVG (default)">
        <TocDemoBox variant="svg" />
      </Variant>

      <Variant title="Line">
        <TocDemoBox variant="line" />
      </Variant>

      <Variant title="Dot">
        <TocDemoBox variant="dot" />
      </Variant>

      <Variant title="Single highlight">
        <TocDemoBox highlight="single" variant="svg" />
      </Variant>
    </>
  );
}
