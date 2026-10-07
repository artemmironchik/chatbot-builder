"use client";

import { Switch as _SwitchPrimitive } from "@base-ui/react/switch";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export type SwitchProps = _SwitchPrimitive.Root.Props;

export function Switch({
  className,
  ...props
}: _SwitchPrimitive.Root.Props): ReactElement {
  return (
    <_SwitchPrimitive.Root
      className={cn(
        // Layout & Size
        "inline-flex h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0",
        "items-center p-px [--thumb-size:--spacing(5)]",
        // Shape & Border
        "rounded-full outline-none",
        // Transitions
        "transition-[background-color,box-shadow] duration-200",
        // Checked state
        "data-checked:bg-primary",
        // Focus state
        "focus-visible:focus-ring",
        // Disabled state
        "data-disabled:disabled-state data-disabled:cursor-not-allowed",
        // Data variants
        "data-unchecked:bg-input",
        // Responsive
        "sm:[--thumb-size:--spacing(4)]",
        className
      )}
      data-slot="switch"
      {...props}
    >
      <_SwitchPrimitive.Thumb
        className={cn(
          // Layout & Size
          "pointer-events-none block aspect-square h-full origin-left",
          "in-[[role=switch]:active,[data-slot=label]:active,[data-slot=field-label]:active]:not-data-disabled:scale-x-110",
          // Shape & Border
          "in-[[role=switch]:active,[data-slot=label]:active,[data-slot=field-label]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.1)]",
          "rounded-(--thumb-size) bg-background shadow-sm",
          // Transitions
          "will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s]",
          // Checked state
          "data-checked:origin-[var(--thumb-size)_50%]",
          "data-checked:translate-x-[calc(var(--thumb-size)-4px)]"
        )}
        data-slot="switch-thumb"
      />
    </_SwitchPrimitive.Root>
  );
}
export const SwitchPrimitive = _SwitchPrimitive;
