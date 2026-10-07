"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement, ReactNode } from "react";

import { triggerIcons } from "~/ui/config/interaction";
import { Separator } from "~/ui/separator";

import { cn } from "~/lib/cn";

export const groupVariants = cva(
  cn(
    // Layout & Size
    "flex w-fit items-stretch has-[>[data-slot=group]]:gap-2",
    // Child selectors
    "*:focus-visible:relative *:focus-visible:z-1 *:has-focus-visible:z-1",
    "*:data-[slot=input-control]:flex-1",
    "[&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit"
  ),
  {
    defaultVariants: {
      orientation: "horizontal",
    },
    variants: {
      orientation: {
        horizontal: cn(
          // Pseudo-elements
          "*:pointer-coarse:after:min-w-auto",
          "*:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:-end-[0.5px]",
          "*:data-slot:has-[~[data-slot]]:before:rounded-e-none",
          "*:[[data-slot]~[data-slot]:not([data-slot=separator])]:before:-start-[0.5px]",
          "*:[[data-slot]~[data-slot]]:before:rounded-s-none",
          // Child selectors
          "*:data-slot:has-[~[data-slot]]:rounded-e-none *:data-slot:has-[~[data-slot]]:border-e-0",
          "*:[[data-slot]~[data-slot]]:rounded-s-none *:[[data-slot]~[data-slot]]:border-s-0"
        ),
        vertical: cn(
          // Layout & Size
          "flex-col",
          // Pseudo-elements
          "*:pointer-coarse:after:min-h-auto",
          "*:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:-bottom-[0.5px]",
          "*:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:hidden",
          "*:data-slot:has-[~[data-slot]]:before:rounded-b-none",
          "*:[[data-slot]~[data-slot]:not([data-slot=separator])]:before:-top-[0.5px]",
          "*:[[data-slot]~[data-slot]]:before:rounded-t-none",
          // Child selectors
          "*:data-slot:has-[~[data-slot]]:rounded-b-none *:data-slot:has-[~[data-slot]]:border-b-0",
          "*:[[data-slot]~[data-slot]]:rounded-t-none *:[[data-slot]~[data-slot]]:border-t-0"
        ),
      },
    },
  }
);

export function Group({
  className,
  orientation,
  children,
  ...props
}: {
  className?: string;
  orientation?: VariantProps<typeof groupVariants>["orientation"];
  children: ReactNode;
} & ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(groupVariants({ orientation }), className)}
      data-orientation={orientation}
      data-slot="group"
      role="group"
      {...props}
    >
      {children}
    </div>
  );
}

export function GroupText({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "relative inline-flex items-center gap-2 px-inset-3",
      // Shape & Border
      "rounded-lg border border-input bg-muted shadow-xs outline-none",
      // Typography
      "whitespace-nowrap text-base text-muted-foreground",
      // Transitions
      "transition-shadow",
      // Pseudo-elements
      "before:pointer-events-none before:absolute before:inset-0",
      "surface-glow before:rounded-inset-lg",
      // Child selectors
      triggerIcons,
      "[&_svg]:shrink-0",
      // Responsive
      "sm:text-sm",
      // Theme variants
      "not-dark:bg-clip-padding",
      className
    ),
    "data-slot": "group-text",
  };
  return useRender({
    defaultTagName: "div",
    props: mergeProps(defaultProps, props),
    render,
  });
}

export function GroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: {
  className?: string;
} & ComponentProps<typeof Separator>): ReactElement {
  return (
    <Separator
      className={cn(
        // Layout & Size
        "pointer-events-none relative z-2",
        "has-[+[data-slot=input-control]:focus-within,+[data-slot=input-group]:focus-within,+[data-slot=select-trigger]:focus-visible+*,+[data-slot=number-field]:focus-within]:translate-x-px",
        // Shape & Border
        "bg-input",
        "has-[+[data-slot=input-control]:focus-within,+[data-slot=input-group]:focus-within,+[data-slot=select-trigger]:focus-visible+*,+[data-slot=number-field]:focus-within]:bg-ring",
        // Pseudo-elements
        "before:absolute before:inset-0",
        // Compound selectors
        "[[data-slot=input-control]:focus-within+&,[data-slot=input-group]:focus-within+&,[data-slot=select-trigger]:focus-visible+*+&,[data-slot=number-field]:focus-within+&,[data-slot=number-field]:focus-within+input+&]:bg-ring",
        "[[data-slot=input-control]:focus-within+&,[data-slot=input-group]:focus-within+&,[data-slot=select-trigger]:focus-visible+*+&,[data-slot=number-field]:focus-within+input+&]:-translate-x-px",
        className
      )}
      orientation={orientation}
      {...props}
    />
  );
}
