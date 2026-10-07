"use client";

import { Progress as _ProgressPrimitive } from "@base-ui/react/progress";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Progress({
  className,
  children,
  ...props
}: _ProgressPrimitive.Root.Props): ReactElement {
  return (
    <_ProgressPrimitive.Root
      className={cn("flex w-full flex-col gap-2", className)}
      data-slot="progress"
      {...props}
    >
      {children ? (
        children
      ) : (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </_ProgressPrimitive.Root>
  );
}

export function ProgressLabel({
  className,
  ...props
}: _ProgressPrimitive.Label.Props): ReactElement {
  return (
    <_ProgressPrimitive.Label
      className={cn("font-medium text-sm", className)}
      data-slot="progress-label"
      {...props}
    />
  );
}

export function ProgressTrack({
  className,
  ...props
}: _ProgressPrimitive.Track.Props): ReactElement {
  return (
    <_ProgressPrimitive.Track
      className={cn(
        "block h-1.5 w-full overflow-hidden rounded-full bg-input",
        className
      )}
      data-slot="progress-track"
      {...props}
    />
  );
}

export function ProgressIndicator({
  className,
  ...props
}: _ProgressPrimitive.Indicator.Props): ReactElement {
  return (
    <_ProgressPrimitive.Indicator
      className={cn("bg-primary transition-[width] duration-500", className)}
      data-slot="progress-indicator"
      {...props}
    />
  );
}

export function ProgressValue({
  className,
  ...props
}: _ProgressPrimitive.Value.Props): ReactElement {
  return (
    <_ProgressPrimitive.Value
      className={cn("text-sm tabular-nums", className)}
      data-slot="progress-value"
      {...props}
    />
  );
}
export const ProgressPrimitive = _ProgressPrimitive;
