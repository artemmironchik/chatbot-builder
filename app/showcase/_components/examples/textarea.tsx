"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Textarea } from "~/ui/textarea";

export function TextareaSection() {
  return (
    <>
      <Variant title="Sizes">
        <div className="flex flex-col gap-2">
          <Textarea placeholder="Small textarea..." size="sm" />
          <Textarea placeholder="Default textarea..." />
          <Textarea placeholder="Large textarea..." size="lg" />
        </div>
      </Variant>
      <Textarea disabled placeholder="Disabled..." />
    </>
  );
}
