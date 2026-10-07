"use client";

import { Checkbox as _CheckboxPrimitive } from "@base-ui/react/checkbox";
import type { ComponentProps, ReactElement } from "react";

import { cn } from "~/lib/cn";

export type CheckboxProps = _CheckboxPrimitive.Root.Props;

export function Checkbox({
  className,
  ...props
}: _CheckboxPrimitive.Root.Props): ReactElement {
  return (
    <_CheckboxPrimitive.Root
      className={cn(
        // Layout & Size
        "relative inline-flex size-4.5 shrink-0 items-center justify-center",
        // Shape & Border
        "rounded-xs border border-input bg-background shadow-xs outline-none ring-ring",
        // Transitions
        "transition-shadow",
        // Pseudo-elements
        "before:pointer-events-none before:absolute before:inset-0 before:rounded-xs",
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
      data-slot="checkbox"
      {...props}
    >
      <_CheckboxPrimitive.Indicator
        className={cn(
          // Layout & Size
          "absolute -inset-px flex items-center justify-center",
          // Shape & Border
          "rounded-xs",
          // Typography
          "text-primary-foreground",
          // Checked state
          "data-checked:bg-primary",
          // Data variants
          "data-unchecked:hidden data-indeterminate:text-foreground"
        )}
        data-slot="checkbox-indicator"
        render={(
          props: ComponentProps<"span">,
          state: _CheckboxPrimitive.Indicator.State
        ) => (
          <span {...props}>
            {state.indeterminate ? (
              <svg
                aria-hidden="true"
                className="size-3.5 sm:size-3"
                fill="none"
                height="24"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                viewBox="0 0 24 24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5.252 12h13.496" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="size-3.5 sm:size-3"
                fill="none"
                height="24"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                viewBox="0 0 24 24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
              </svg>
            )}
          </span>
        )}
      />
    </_CheckboxPrimitive.Root>
  );
}
export const CheckboxPrimitive = _CheckboxPrimitive;
