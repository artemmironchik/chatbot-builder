"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Label } from "~/ui/label";
import { Separator } from "~/ui/separator";

export function SeparatorSection() {
  return (
    <Variant title="Orientations">
      <div className="grid grid-cols-3 gap-8">
        <div className="flex flex-col gap-3">
          <Label render={<span />} variant="sublabel">
            Horizontal
          </Label>
          <Separator />
        </div>
        <div className="flex flex-col gap-3">
          <Label render={<span />} variant="sublabel">
            Vertical
          </Label>
          <div className="flex h-8 items-center gap-4">
            <p className="text-sm">A</p>
            <Separator orientation="vertical" />
            <p className="text-sm">B</p>
            <Separator orientation="vertical" />
            <p className="text-sm">C</p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Label render={<span />} variant="sublabel">
            In Context
          </Label>
          <div className="flex flex-col rounded-md border p-3">
            <p className="font-medium text-sm">Section Title</p>
            <Separator className="my-2" />
            <p className="text-muted-foreground text-sm">
              Content below the separator.
            </p>
          </div>
        </div>
      </div>
    </Variant>
  );
}
