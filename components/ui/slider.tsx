"use client";

import { Slider as _SliderPrimitive } from "@base-ui/react/slider";
import type { ComponentProps, ReactElement } from "react";

import { cn } from "~/lib/cn";

export type SliderProps = _SliderPrimitive.Root.Props;
export type SliderRootProps = _SliderPrimitive.Root.Props;
export type SliderControlProps = _SliderPrimitive.Control.Props;
export type SliderTrackProps = _SliderPrimitive.Track.Props;
export type SliderIndicatorProps = _SliderPrimitive.Indicator.Props;
export type SliderThumbProps = _SliderPrimitive.Thumb.Props;
export type SliderValueProps = _SliderPrimitive.Value.Props;

export function SliderRoot({
  className,
  thumbAlignment = "edge",
  ...props
}: SliderRootProps): ReactElement {
  return (
    <_SliderPrimitive.Root
      className={cn("data-[orientation=horizontal]:w-full", className)}
      data-slot="slider-root"
      thumbAlignment={thumbAlignment}
      {...props}
    />
  );
}

export function SliderControl({
  className,
  ...props
}: SliderControlProps): ReactElement {
  return (
    <_SliderPrimitive.Control
      className={cn(
        "flex cursor-pointer touch-none select-none",
        "data-disabled:disabled-state",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44",
        "data-[orientation=horizontal]:w-full data-[orientation=horizontal]:min-w-44",
        "data-[orientation=vertical]:flex-col",
        className
      )}
      data-slot="slider-control"
      {...props}
    />
  );
}

export function SliderTrack({
  className,
  ...props
}: SliderTrackProps): ReactElement {
  return (
    <_SliderPrimitive.Track
      className={cn(
        "relative grow select-none",
        "before:absolute before:rounded-full before:bg-field-track",
        "data-[orientation=horizontal]:h-1 data-[orientation=vertical]:h-full",
        "data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-1",
        "data-[orientation=horizontal]:before:inset-x-0.5 data-[orientation=horizontal]:before:inset-y-0",
        "data-[orientation=vertical]:before:inset-x-0 data-[orientation=vertical]:before:inset-y-0.5",
        className
      )}
      data-slot="slider-track"
      {...props}
    />
  );
}

export function SliderIndicator({
  className,
  ...props
}: SliderIndicatorProps): ReactElement {
  return (
    <_SliderPrimitive.Indicator
      className={cn(
        "select-none rounded-full bg-field-range",
        "data-[orientation=horizontal]:ms-0.5 data-[orientation=vertical]:mb-0.5",
        className
      )}
      data-slot="slider-indicator"
      {...props}
    />
  );
}

export type SliderBufferedProps = ComponentProps<"div">;

export function SliderBuffered({
  className,
  ...props
}: SliderBufferedProps): ReactElement {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0.5 inset-y-0 origin-left rounded-full bg-field-range/30",
        className
      )}
      data-slot="slider-buffered"
      {...props}
    />
  );
}

export type SliderHoverRangeProps = ComponentProps<"div">;

export function SliderHoverRange({
  className,
  ...props
}: SliderHoverRangeProps): ReactElement {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0.5 inset-y-0 origin-left rounded-full bg-field-range/50",
        className
      )}
      data-slot="slider-hover-range"
      {...props}
    />
  );
}

export function SliderThumb({
  className,
  ...props
}: SliderThumbProps): ReactElement {
  return (
    <_SliderPrimitive.Thumb
      className={cn(
        // Layout & Size
        "block size-2.5 shrink-0 select-none",
        // Shape & Background
        "rounded-full border border-field-track bg-field-range not-dark:bg-clip-padding",
        // Shadow & Effects
        "shadow-xs outline-none transition-[box-shadow,scale]",
        "surface-glow before:absolute before:inset-0 before:rounded-full",
        // States
        "has-focus-visible:focus-ring",
        "data-dragging:scale-120",
        "[:has(*:focus-visible),[data-dragging]]:shadow-none",
        className
      )}
      data-slot="slider-thumb"
      {...props}
    />
  );
}

export function Slider({
  children,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: SliderRootProps): ReactElement {
  let _values: number[];
  if (value !== undefined) {
    _values = Array.isArray(value) ? value : [value];
  } else if (defaultValue === undefined) {
    _values = [min];
  } else {
    _values = Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  }

  // Mirror Root's aria-label/aria-labelledby onto each thumb so the hidden
  // <input type=range> Base UI renders inside the thumb is labelled (Base UI
  // does not propagate it from Root).
  const thumbAriaLabel = props["aria-label"];
  const thumbAriaLabelledby = props["aria-labelledby"];

  return (
    <SliderRoot
      defaultValue={defaultValue}
      max={max}
      min={min}
      value={value}
      {...props}
    >
      {children}
      <SliderControl>
        <SliderTrack>
          <SliderIndicator />
          {Array.from({ length: _values.length }, (_, index) => (
            <SliderThumb
              aria-label={thumbAriaLabelledby ? undefined : thumbAriaLabel}
              aria-labelledby={thumbAriaLabelledby}
              index={index}
              key={String(index)}
            />
          ))}
        </SliderTrack>
      </SliderControl>
    </SliderRoot>
  );
}

export function SliderValue({
  className,
  ...props
}: SliderValueProps): ReactElement {
  return (
    <_SliderPrimitive.Value
      className={cn("flex justify-end text-sm", className)}
      data-slot="slider-value"
      {...props}
    />
  );
}

export const SliderPrimitive = _SliderPrimitive;
