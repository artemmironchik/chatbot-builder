"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";

import { triggerIcons, triggerIconsStatic } from "~/ui/config/interaction";

import { cn } from "~/lib/cn";

export const markerVariants = cva(
  cn(
    // Layout & Size
    "group/marker relative flex min-h-4 w-full items-center gap-2",
    // Typography
    "text-left text-muted-foreground text-sm",
    // Compound selectors
    triggerIcons,
    "[a]:underline [a]:underline-offset-3 [a]:hover:text-foreground"
  ),
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        border: "border-border border-b pb-2",
        default: "",
        separator: cn(
          // Pseudo-elements
          "before:mr-1 before:h-px before:min-w-0 before:flex-1 before:bg-border",
          "after:ml-1 after:h-px after:min-w-0 after:flex-1 after:bg-border"
        ),
      },
    },
  }
);

export function Marker({
  className,
  render,
  variant = "default",
  ...props
}: useRender.ComponentProps<"div"> &
  VariantProps<typeof markerVariants>): ReactElement {
  const defaultProps = {
    className: cn(markerVariants({ variant }), className),
    "data-slot": "marker",
    "data-variant": variant,
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
    state: {
      slot: "marker",
      variant,
    },
  });
}

export function MarkerIcon({
  className,
  ...props
}: ComponentProps<"span">): ReactElement {
  return (
    <span
      aria-hidden="true"
      className={cn(
        // Layout & Size
        "size-4 shrink-0",
        // Compound selectors
        triggerIcons,
        triggerIconsStatic,
        className
      )}
      data-slot="marker-icon"
      {...props}
    />
  );
}

export function MarkerContent({
  className,
  ...props
}: ComponentProps<"span">): ReactElement {
  return (
    <span
      className={cn(
        // Layout & Size
        "wrap-break-word min-w-0",
        // State
        "group-data-[variant=separator]/marker:flex-none",
        "group-data-[variant=separator]/marker:text-center",
        className
      )}
      data-slot="marker-content"
      {...props}
    />
  );
}
