"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export const badgeVariants = cva(
  cn(
    // Layout & Size
    "relative inline-flex shrink-0 items-center justify-center gap-1",
    // Shape & Border
    "border border-transparent outline-none",
    // Typography
    "whitespace-nowrap font-medium",
    // Transitions
    "transition-shadow",
    // Pseudo-elements
    "[button&,a&]:pointer-coarse:after:absolute [button&,a&]:pointer-coarse:after:size-full",
    "[button&,a&]:pointer-coarse:after:min-h-11 [button&,a&]:pointer-coarse:after:min-w-11",
    // Focus state
    "focus-visible:focus-ring",
    // Disabled state
    "disabled:disabled-state",
    // Child selectors
    "[&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-3.5",
    "sm:[&_svg:not([class*='size-'])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    // Compound selectors
    "[button&,a&]:cursor-pointer"
  ),
  {
    defaultVariants: {
      corners: "default",
      size: "default",
      variant: "default",
    },
    variants: {
      corners: {
        circle: "rounded-full px-inset-1.5",
        default: "",
      },
      size: {
        count: "h-4 min-w-4 font-mono text-xs tabular-nums",
        default:
          "h-5.5 min-w-5.5 rounded-sm px-inset-1 text-sm sm:h-4.5 sm:min-w-4.5 sm:text-xs",
        lg: "h-6.5 min-w-6.5 rounded-sm px-inset-1.5 text-base sm:h-5.5 sm:min-w-5.5 sm:text-sm",
        sm: "h-5 min-w-5 rounded-xs px-inset-1 text-xs sm:h-4 sm:min-w-4 sm:text-2xs",
      },
      variant: {
        "count-ghost": "border-transparent text-foreground/50",
        "count-muted": "border-transparent text-muted-foreground",
        "count-outline": "rounded border-input px-1 text-muted-foreground",
        "count-solid":
          "rounded border-transparent bg-muted px-1 text-muted-foreground",
        default:
          "bg-primary text-primary-foreground [button&,a&]:hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-on-fill [button&,a&]:hover:bg-destructive/90",
        error: "bg-destructive/10 text-destructive-foreground",
        info: "x bg-info/10 text-info-foreground",
        outline:
          "border-input bg-background text-foreground [button&,a&]:hover:bg-accent",
        secondary:
          "bg-secondary text-secondary-foreground [button&,a&]:hover:bg-secondary/90",
        success: "bg-success/10 text-success-foreground",
        warning: "bg-warning/10 text-warning-foreground",
      },
    },
  }
);

export interface BadgeProps extends useRender.ComponentProps<"span"> {
  corners?: VariantProps<typeof badgeVariants>["corners"];
  size?: VariantProps<typeof badgeVariants>["size"];
  variant?: VariantProps<typeof badgeVariants>["variant"];
}

export function Badge({
  className,
  variant,
  size,
  corners,
  render,
  ...props
}: BadgeProps): ReactElement {
  const defaultProps = {
    className: cn(badgeVariants({ className, corners, size, variant })),
    "data-slot": "badge",
  };

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(defaultProps, props),
    render,
  });
}
