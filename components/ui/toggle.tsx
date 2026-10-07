"use client";

import { Toggle as _TogglePrimitive } from "@base-ui/react/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

import {
  touchTarget,
  triggerIcons,
  triggerIconsDim,
  triggerIconsStatic,
} from "~/ui/config/interaction";

import { cn } from "~/lib/cn";

export const toggleVariants = cva(
  cn(
    // Layout & Size
    "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5",
    // Shape & Border
    "rounded-md border outline-none",
    // Typography
    "whitespace-nowrap font-medium text-base text-foreground",
    // Transitions
    "transition-[background-color,box-shadow,border,color,opacity]",
    // Pseudo-elements
    "before:pointer-events-none before:absolute before:inset-0",
    "before:rounded-inset-lg",
    // Pointer/Touch
    touchTarget,
    // Hover state
    "hover:bg-accent/50",
    // Active state
    "data-pressed:bg-surface-tint-strong data-pressed:text-accent-foreground",
    // Focus state
    "focus-visible:focus-ring",
    // Error state — self (standalone Toggle) or ancestor (ToggleGroup root)
    "in-aria-invalid:error-state aria-invalid:error-state",
    // Disabled state
    "disabled:disabled-state",
    // Child selectors
    triggerIcons,
    triggerIconsStatic,
    triggerIconsDim,
    // Icon-only auto-detection
    "has-[>svg:only-child]:aspect-square has-[>svg:only-child]:gap-0 has-[>svg:only-child]:px-0",
    // Responsive
    "sm:text-sm"
  ),
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default:
          "h-field-md px-inset-3 has-[>svg:last-child:not(:only-child)]:pr-inset-2.5 has-[>svg:first-child:not(:only-child)]:pl-inset-2.5 sm:h-field-sm",
        lg: "h-field-lg px-inset-3.5 has-[>svg:last-child:not(:only-child)]:pr-inset-3 has-[>svg:first-child:not(:only-child)]:pl-inset-3 sm:h-field-md",
        sm: "h-field-sm px-inset-2.5 has-[>svg:last-child:not(:only-child)]:pr-inset-2 has-[>svg:first-child:not(:only-child)]:pl-inset-2 sm:h-field-xs",
      },
      variant: {
        default: "border-transparent data-pressed:bg-accent",
        outline: cn(
          // Shape & Border
          "border-input bg-popover shadow-xs",
          // Pseudo-elements
          "not-disabled:not-active:not-data-pressed:surface-glow",
          // Hover state
          "hover:bg-input",
          // Active state
          "data-pressed:bg-input",
          // Theme variants
          "not-dark:bg-clip-padding",
          // Compound selectors
          "[:disabled,:active,[data-pressed]]:shadow-none"
        ),
      },
    },
  }
);

function flattenFragments(
  children: ReactNode
): ReturnType<typeof Children.toArray> {
  return Children.toArray(children).flatMap((child) => {
    if (isValidElement(child) && child.type === Fragment) {
      return flattenFragments(
        (child.props as { children: ReactNode }).children
      );
    }
    return [child];
  });
}

function wrapTextChildren(children: ReactNode): ReactNode {
  return flattenFragments(children).map((child, i) => {
    if (typeof child === "string" || typeof child === "number") {
      return <span key={`toggle-text-${i}`}>{child}</span>;
    }
    if (isValidElement(child)) {
      return cloneElement(child, { key: `toggle-child-${i}` });
    }
    return child;
  });
}

export type ToggleProps = _TogglePrimitive.Props &
  VariantProps<typeof toggleVariants>;

export function Toggle({
  className,
  variant,
  size,
  children,
  ...props
}: ToggleProps): ReactElement {
  return (
    <_TogglePrimitive
      className={cn(toggleVariants({ className, size, variant }))}
      data-slot="toggle"
      {...props}
    >
      {wrapTextChildren(children)}
    </_TogglePrimitive>
  );
}
export const TogglePrimitive = _TogglePrimitive;
