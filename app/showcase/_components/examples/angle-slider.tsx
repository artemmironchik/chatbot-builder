"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  AngleSlider,
  AngleSliderRange,
  AngleSliderThumb,
  AngleSliderTrack,
  AngleSliderValue,
} from "~/ui/angle-slider";

export function AngleSliderSection() {
  return (
    <>
      <Variant title="Default">
        <AngleSlider defaultValue={[180]} max={360} min={0} step={1}>
          <AngleSliderTrack>
            <AngleSliderRange />
          </AngleSliderTrack>
          <AngleSliderThumb />
          <AngleSliderValue />
        </AngleSlider>
      </Variant>
      <Variant title="Range">
        <RangeDemo />
      </Variant>
      <Variant title="Large">
        <AngleSlider defaultValue={[90]} max={360} min={0} size={80} step={5}>
          <AngleSliderTrack>
            <AngleSliderRange />
          </AngleSliderTrack>
          <AngleSliderThumb />
          <AngleSliderValue />
        </AngleSlider>
      </Variant>
      <Variant title="Disabled">
        <AngleSlider defaultValue={[135]} disabled max={360} min={0} step={1}>
          <AngleSliderTrack>
            <AngleSliderRange />
          </AngleSliderTrack>
          <AngleSliderThumb />
          <AngleSliderValue />
        </AngleSlider>
      </Variant>
    </>
  );
}

function RangeDemo() {
  const [value, setValue] = useState([90, 270]);

  return (
    <div className="flex flex-col items-center gap-4">
      <AngleSlider
        max={360}
        min={0}
        minStepsBetweenThumbs={2}
        onValueChange={setValue}
        size={80}
        step={5}
        value={value}
      >
        <AngleSliderTrack>
          <AngleSliderRange />
        </AngleSliderTrack>
        <AngleSliderThumb index={0} />
        <AngleSliderThumb index={1} />
        <AngleSliderValue />
      </AngleSlider>
      <p className="text-muted-foreground text-sm">
        {value[0]}° &ndash; {value[1]}° &nbsp;|&nbsp; Arc:{" "}
        {Math.abs((value[1] ?? 0) - (value[0] ?? 0))}°
      </p>
    </div>
  );
}
