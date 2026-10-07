"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Slider } from "~/ui/slider";

export function SliderSection() {
  return (
    <>
      <Variant title="Single">
        <Slider aria-label="Single slider" defaultValue={50} max={100} />
      </Variant>
      <Variant title="Range">
        <Slider aria-label="Range slider" defaultValue={[25, 75]} max={100} />
      </Variant>
      <Variant title="Disabled">
        <Slider
          aria-label="Disabled slider"
          defaultValue={50}
          disabled
          max={100}
        />
      </Variant>
      <Variant title="Vertical">
        <Slider
          aria-label="Vertical slider"
          className="h-44"
          defaultValue={50}
          max={100}
          orientation="vertical"
        />
      </Variant>
    </>
  );
}
