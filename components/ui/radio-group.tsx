"use client";

import { Radio as _RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as _RadioGroupPrimitive } from "@base-ui/react/radio-group";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export type RadioGroupProps = _RadioGroupPrimitive.Props;

export function RadioGroup({
  className,
  ...props
}: _RadioGroupPrimitive.Props): ReactElement {
  return (
    <_RadioGroupPrimitive
      className={cn("flex flex-col gap-3", className)}
      data-slot="radio-group"
      {...props}
    />
  );
}

export function Radio({
  className,
  ...props
}: _RadioPrimitive.Root.Props): ReactElement {
  return (
    <_RadioPrimitive.Root
      className={cn(
        // Layout & Size
        "relative inline-flex size-4.5 shrink-0 items-center justify-center",
        // Shape & Border
        "rounded-full border border-input bg-background shadow-xs outline-none",
        // Transitions
        "transition-shadow",
        // Pseudo-elements
        "before:pointer-events-none before:absolute before:inset-0 before:rounded-full",
        "not-data-disabled:not-data-checked:not-aria-invalid:surface-glow",
        // Focus state
        "focus-visible:focus-ring",
        // Error state
        "aria-invalid:error-state",
        // Disabled state
        "data-disabled:disabled-state data-disabled:cursor-not-allowed",
        // Responsive
        "sm:size-4",
        // Theme variants
        "not-dark:bg-clip-padding",
        // Compound selectors
        "[[data-disabled],[data-checked],[aria-invalid]]:shadow-none",
        className
      )}
      data-slot="radio"
      {...props}
    >
      <_RadioPrimitive.Indicator
        className={cn(
          "absolute inset-0 flex items-center justify-center rounded-full",
          "data-checked:bg-primary",
          "data-unchecked:hidden",
          "before:size-1/2 before:rounded-full before:bg-primary-foreground"
        )}
        data-slot="radio-indicator"
      />
    </_RadioPrimitive.Root>
  );
}

export const RadioGroupItem = Radio;
export const RadioGroupPrimitive = _RadioGroupPrimitive;
export const RadioPrimitive = _RadioPrimitive;
