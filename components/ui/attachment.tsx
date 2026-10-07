"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";

import { Button, type ButtonProps } from "~/ui/button";

import { cn } from "~/lib/cn";

const attachmentVariants = cva(
  cn(
    // Layout & Size
    "group/attachment relative flex w-fit min-w-0 max-w-full shrink-0 flex-wrap",
    // Shape & Border — `shadow-xs` + `surface-glow` match `~/ui/card`, so an
    // attachment tile sits at the same elevation as every other card surface.
    "rounded-xl border bg-card text-card-foreground shadow-xs",
    // Transitions
    "transition-colors",
    // Pseudo-elements
    "before:pointer-events-none before:absolute before:inset-0",
    "surface-glow before:rounded-inset-xl",
    // State
    "focus-within:focus-ring",
    "has-[>a,>button]:hover:bg-muted/50",
    "data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed"
  ),
  {
    defaultVariants: {
      orientation: "horizontal",
      size: "default",
    },
    variants: {
      orientation: {
        horizontal: "min-w-40 items-center",
        vertical: "w-24 flex-col has-data-[slot=attachment-content]:w-30",
      },
      size: {
        default: cn(
          "gap-2 text-sm",
          "has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2",
          "has-data-[slot=attachment-media]:p-2"
        ),
        sm: cn(
          "gap-2.5 text-xs",
          "has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5",
          "has-data-[slot=attachment-media]:p-1.5"
        ),
        xs: cn(
          "gap-1.5 rounded-lg text-xs",
          "has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1",
          "has-data-[slot=attachment-media]:p-1"
        ),
      },
    },
  }
);

export function Attachment({
  className,
  orientation = "horizontal",
  size = "default",
  state = "done",
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof attachmentVariants> & {
    state?: "idle" | "uploading" | "processing" | "error" | "done";
  }): ReactElement {
  return (
    <div
      className={cn(attachmentVariants({ orientation, size }), className)}
      data-orientation={orientation}
      data-size={size}
      data-slot="attachment"
      data-state={state}
      {...props}
    />
  );
}

// Icon sizing is hand-written rather than using `triggerIcons` — the glyph
// scales with both the parent's `size` and `orientation`, which the shared
// utility has no way to express.
const attachmentMediaVariants = cva(
  cn(
    // Layout & Size
    "relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden",
    // Shape & Border
    "rounded-lg bg-muted text-foreground",
    // State
    "group-data-[orientation=vertical]/attachment:w-full",
    "group-data-[size=sm]/attachment:w-8",
    "group-data-[size=xs]/attachment:w-7 group-data-[size=xs]/attachment:rounded-md",
    "group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive",
    "group-data-[orientation=vertical]/attachment:*:data-[slot=spinner]:size-6!",
    // Compound selectors
    "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
    "group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6",
    "group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5"
  ),
  {
    defaultVariants: {
      variant: "icon",
    },
    variants: {
      variant: {
        icon: "",
        image: cn(
          // /5-grid alpha — upstream's 60% is off-grid.
          "opacity-50",
          "group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100",
          "*:[img]:aspect-square *:[img]:w-full *:[img]:object-cover"
        ),
      },
    },
  }
);

export function AttachmentMedia({
  className,
  variant = "icon",
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof attachmentMediaVariants>): ReactElement {
  return (
    <div
      className={cn(attachmentMediaVariants({ variant }), className)}
      data-slot="attachment-media"
      data-variant={variant}
      {...props}
    />
  );
}

export function AttachmentContent({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "min-w-0 max-w-full flex-1",
        // Typography
        "leading-tight",
        // State
        "group-data-[orientation=vertical]/attachment:px-1",
        className
      )}
      data-slot="attachment-content"
      {...props}
    />
  );
}

export function AttachmentTitle({
  className,
  ...props
}: ComponentProps<"span">): ReactElement {
  return (
    <span
      className={cn(
        // Layout & Size
        "block min-w-0 max-w-full truncate",
        // Typography
        "font-medium",
        // State
        "group-data-[state=processing]/attachment:animate-skeleton",
        "group-data-[state=uploading]/attachment:animate-skeleton",
        className
      )}
      data-slot="attachment-title"
      {...props}
    />
  );
}

export function AttachmentDescription({
  className,
  ...props
}: ComponentProps<"span">): ReactElement {
  return (
    <span
      className={cn(
        // Layout & Size
        "mt-0.5 block min-w-0 max-w-full truncate",
        // Typography
        "text-muted-foreground text-xs",
        // State
        "group-data-[state=error]/attachment:text-destructive/80",
        className
      )}
      data-slot="attachment-description"
      {...props}
    />
  );
}

export function AttachmentActions({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "relative z-20 flex shrink-0 items-center",
        // State
        "group-data-[orientation=vertical]/attachment:absolute",
        "group-data-[orientation=vertical]/attachment:top-3",
        "group-data-[orientation=vertical]/attachment:right-3",
        "group-data-[orientation=vertical]/attachment:gap-1",
        className
      )}
      data-slot="attachment-actions"
      {...props}
    />
  );
}

export function AttachmentAction({
  className,
  size = "xs",
  variant = "ghost",
  ...props
}: ButtonProps): ReactElement {
  return (
    <Button
      className={className}
      data-slot="attachment-action"
      size={size}
      variant={variant}
      {...props}
    />
  );
}

export function AttachmentTrigger({
  className,
  render,
  type,
  ...props
}: useRender.ComponentProps<"button">): ReactElement {
  const defaultProps = {
    className: cn("absolute inset-0 z-10 outline-none", className),
    "data-slot": "attachment-trigger",
    type: render ? type : (type ?? "button"),
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
    state: {
      slot: "attachment-trigger",
    },
  });
}

export function AttachmentGroup({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex min-w-0 gap-3 overflow-x-auto overscroll-x-contain py-1",
        "hide-scrollbar snap-x snap-mandatory scroll-px-1",
        // Compound selectors
        "*:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start",
        className
      )}
      data-slot="attachment-group"
      {...props}
    />
  );
}
