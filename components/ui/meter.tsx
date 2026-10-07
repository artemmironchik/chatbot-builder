"use client";

import { Meter as _MeterPrimitive } from "@base-ui/react/meter";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Meter({
  className,
  children,
  ...props
}: _MeterPrimitive.Root.Props): ReactElement {
  return (
    <_MeterPrimitive.Root
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    >
      {children ? (
        children
      ) : (
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      )}
    </_MeterPrimitive.Root>
  );
}

export function MeterLabel({
  className,
  ...props
}: _MeterPrimitive.Label.Props): ReactElement {
  return (
    <_MeterPrimitive.Label
      className={cn("font-medium text-foreground text-sm", className)}
      data-slot="meter-label"
      {...props}
    />
  );
}

export function MeterTrack({
  className,
  ...props
}: _MeterPrimitive.Track.Props): ReactElement {
  return (
    <_MeterPrimitive.Track
      className={cn("block h-2 w-full overflow-hidden bg-input", className)}
      data-slot="meter-track"
      {...props}
    />
  );
}

export function MeterIndicator({
  className,
  ...props
}: _MeterPrimitive.Indicator.Props): ReactElement {
  return (
    <_MeterPrimitive.Indicator
      className={cn("bg-primary transition-[width] duration-500", className)}
      data-slot="meter-indicator"
      {...props}
    />
  );
}

export function MeterValue({
  className,
  ...props
}: _MeterPrimitive.Value.Props): ReactElement {
  return (
    <_MeterPrimitive.Value
      className={cn("text-foreground text-sm tabular-nums", className)}
      data-slot="meter-value"
      {...props}
    />
  );
}
export const MeterPrimitive = _MeterPrimitive;
