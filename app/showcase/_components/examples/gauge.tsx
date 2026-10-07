"use client";

import { useEffect, useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  Gauge,
  GaugeCombined,
  GaugeIndicator,
  GaugeLabel,
  GaugeRange,
  GaugeTrack,
  GaugeValueText,
} from "~/ui/gauge";

const shapeVariants = [
  { endAngle: 90, label: "Semi Circle", startAngle: -90 },
  { endAngle: 135, label: "Three Quarter", startAngle: -135 },
  { endAngle: 360, label: "Full Circle", startAngle: 0 },
] as const;

function AnimatedGaugeVariants() {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setValue((prev) => {
        if (prev >= 72) {
          clearInterval(interval);
          return 72;
        }
        return prev + 1;
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-8">
      {shapeVariants.map((variant) => (
        <Gauge
          endAngle={variant.endAngle}
          key={variant.label}
          size={120}
          startAngle={variant.startAngle}
          thickness={8}
          value={value}
        >
          <GaugeIndicator>
            <GaugeTrack />
            <GaugeRange />
          </GaugeIndicator>
          <GaugeValueText />
          <GaugeLabel>{variant.label}</GaugeLabel>
        </Gauge>
      ))}
    </div>
  );
}

export function GaugeSection() {
  return (
    <>
      <Variant title="Default">
        <Gauge size={180} thickness={12} value={85}>
          <GaugeIndicator>
            <GaugeTrack />
            <GaugeRange />
          </GaugeIndicator>
          <GaugeValueText />
          <GaugeLabel>Performance</GaugeLabel>
        </Gauge>
      </Variant>
      <Variant title="Shape variants (animated)">
        <AnimatedGaugeVariants />
      </Variant>
      <Variant title="Sizes">
        <div className="flex flex-wrap items-end gap-4">
          <GaugeCombined size={80} thickness={6} value={60} />
          <GaugeCombined size={120} thickness={8} value={60} />
          <GaugeCombined size={160} thickness={10} value={60} />
        </div>
      </Variant>
    </>
  );
}
