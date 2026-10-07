"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Fps } from "~/ui/fps";

export function FpsSection() {
  return (
    <>
      <Variant title="Absolute (in container)">
        <div className="relative h-32 w-full rounded-lg border bg-muted/50">
          <Fps position="top-right" strategy="absolute" />
          <div className="flex size-full flex-col items-center justify-center gap-1">
            <span className="text-sm">Absolute positioning</span>
            <span className="text-muted-foreground text-xs">
              Relative to container, no portal
            </span>
          </div>
        </div>
      </Variant>
      <Variant title="With label">
        <div className="relative h-32 w-full rounded-lg border bg-muted/50">
          <Fps label="FPS" position="top-left" strategy="absolute" />
          <div className="flex size-full flex-col items-center justify-center gap-1">
            <span className="text-sm">Labeled counter</span>
            <span className="text-muted-foreground text-xs">Top-left</span>
          </div>
        </div>
      </Variant>
    </>
  );
}
