"use client";

import { useEffect, useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  CircularProgress,
  CircularProgressCombined,
  CircularProgressIndicator,
  CircularProgressRange,
  CircularProgressTrack,
  CircularProgressValueText,
} from "~/ui/circular-progress";

function AnimatedCircularProgress() {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setValue((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 150);
    return () => clearInterval(interval);
  }, []);

  return (
    <CircularProgress size={60} value={value}>
      <CircularProgressIndicator>
        <CircularProgressTrack />
        <CircularProgressRange />
      </CircularProgressIndicator>
      <CircularProgressValueText />
    </CircularProgress>
  );
}

const colorThemes = [
  {
    name: "Success",
    rangeClass: "text-success",
    textClass: "text-success",
    trackClass: "text-success/20",
    value: 72,
  },
  {
    name: "Warning",
    rangeClass: "text-warning",
    textClass: "text-warning",
    trackClass: "text-warning/20",
    value: 45,
  },
  {
    name: "Destructive",
    rangeClass: "text-destructive",
    textClass: "text-destructive",
    trackClass: "text-destructive/20",
    value: 20,
  },
  {
    name: "Info",
    rangeClass: "text-info",
    textClass: "text-info",
    trackClass: "text-info/20",
    value: 88,
  },
];

export function CircularProgressSection() {
  return (
    <>
      <Variant title="Animated">
        <AnimatedCircularProgress />
      </Variant>
      <Variant title="Static sizes">
        <div className="flex items-center gap-4">
          <CircularProgressCombined size={40} value={65} />
          <CircularProgressCombined size={60} value={65} />
          <CircularProgressCombined size={80} value={65} />
        </div>
      </Variant>
      <Variant title="Color themes">
        <div className="flex flex-wrap items-center gap-4">
          {colorThemes.map((theme) => (
            <div className="flex flex-col items-center gap-1" key={theme.name}>
              <CircularProgress size={60} value={theme.value}>
                <CircularProgressIndicator>
                  <CircularProgressTrack className={theme.trackClass} />
                  <CircularProgressRange className={theme.rangeClass} />
                </CircularProgressIndicator>
                <CircularProgressValueText className={theme.textClass} />
              </CircularProgress>
              <span className="text-muted-foreground text-xs">
                {theme.name}
              </span>
            </div>
          ))}
        </div>
      </Variant>
      <Variant title="Indeterminate">
        <CircularProgress size={48} value={null}>
          <CircularProgressIndicator>
            <CircularProgressTrack />
            <CircularProgressRange />
          </CircularProgressIndicator>
        </CircularProgress>
      </Variant>
    </>
  );
}
