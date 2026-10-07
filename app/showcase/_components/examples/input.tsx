"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Input } from "~/ui/input";

export function InputSection() {
  return (
    <>
      <Variant title="Sizes">
        <div className="flex flex-col gap-2">
          <Input placeholder="Small input..." size="sm" />
          <Input placeholder="Default input..." />
          <Input placeholder="Large input..." size="lg" />
        </div>
      </Variant>
      <Input disabled placeholder="Disabled input..." />
      <Input aria-label="Upload file" type="file" />
    </>
  );
}
