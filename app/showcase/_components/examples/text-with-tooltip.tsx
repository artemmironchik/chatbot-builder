"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Label } from "~/ui/label";
import { TextWithTooltip } from "~/ui/text-with-tooltip";

export function TextWithTooltipSection() {
  return (
    <Variant title="Truncation Variants">
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            Short (no truncation)
          </Label>
          <div className="w-48 rounded-md border border-border p-2">
            <TextWithTooltip text="Short text" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            Long (tooltip on hover)
          </Label>
          <div className="w-48 rounded-md border border-border p-2">
            <TextWithTooltip text="A long string that overflows its container and reveals a tooltip on hover" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            Custom className
          </Label>
          <div className="w-48 rounded-md border border-border p-2">
            <TextWithTooltip
              className="font-medium text-sm"
              text="Custom className with truncated content example"
            />
          </div>
        </div>
      </div>
    </Variant>
  );
}
