"use client";

import { Variant } from "~/app/showcase/_components/section";

import { ColorSwatch } from "~/ui/color-swatch";

const PALETTE = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
] as const;

const ALPHA_STEPS = [1, 0.8, 0.6, 0.4, 0.2] as const;

export function ColorSwatchSection() {
  return (
    <>
      <Variant title="Default">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <ColorSwatch color="#3b82f6" />
            <span className="text-muted-foreground text-sm">Primary Blue</span>
          </div>
          <div className="flex items-center gap-3">
            {PALETTE.map((c) => (
              <ColorSwatch color={c} key={c} />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <ColorSwatch color="#3b82f6" disabled />
            <span className="text-muted-foreground text-sm">Disabled</span>
          </div>
        </div>
      </Variant>
      <Variant title="Sizes">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="w-16 text-muted-foreground text-xs">sm</span>
            <div className="flex gap-2">
              {PALETTE.slice(0, 5).map((c) => (
                <ColorSwatch color={c} key={c} size="sm" />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-16 text-muted-foreground text-xs">default</span>
            <div className="flex gap-2">
              {PALETTE.slice(0, 5).map((c) => (
                <ColorSwatch color={c} key={c} size="default" />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-16 text-muted-foreground text-xs">lg</span>
            <div className="flex gap-2">
              {PALETTE.slice(0, 5).map((c) => (
                <ColorSwatch color={c} key={c} size="lg" />
              ))}
            </div>
          </div>
        </div>
      </Variant>
      <Variant title="Transparency">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="w-28 text-muted-foreground text-xs">
              With pattern
            </span>
            <div className="flex gap-2">
              {ALPHA_STEPS.map((a) => (
                <ColorSwatch color={`rgba(59, 130, 246, ${a})`} key={a} />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-28 text-muted-foreground text-xs">
              Without pattern
            </span>
            <div className="flex gap-2">
              {ALPHA_STEPS.map((a) => (
                <ColorSwatch
                  color={`rgba(59, 130, 246, ${a})`}
                  key={a}
                  withoutTransparency
                />
              ))}
            </div>
          </div>
        </div>
      </Variant>
    </>
  );
}
