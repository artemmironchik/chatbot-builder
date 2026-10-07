"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";

import { cn } from "~/lib/cn";

export function BubbleGroup({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn("flex min-w-0 flex-col gap-2", className)}
      data-slot="bubble-group"
      {...props}
    />
  );
}

// Variants style the *child* `[data-slot=bubble-content]`, not the root — the
// root only handles alignment and width, so a Bubble can carry reactions and a
// footer outside the tinted surface.
const bubbleVariants = cva(
  cn(
    // Layout & Size
    "group/bubble relative flex w-fit min-w-0 max-w-[80%] flex-col gap-1",
    // State
    "data-[align=end]:self-end group-data-[align=end]/message:self-end",
    "data-[variant=ghost]:max-w-full"
  ),
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: cn(
          "*:data-[slot=bubble-content]:bg-primary *:data-[slot=bubble-content]:text-primary-foreground",
          "[&>[data-slot=bubble-content]:is(button,a):hover]:bg-primary/80"
        ),
        destructive: cn(
          "*:data-[slot=bubble-content]:bg-destructive/10 *:data-[slot=bubble-content]:text-destructive",
          "[&>[data-slot=bubble-content]:is(button,a):hover]:bg-destructive/20",
          // Theme
          "dark:*:data-[slot=bubble-content]:bg-destructive/20",
          "dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-destructive/30"
        ),
        ghost: cn(
          "border-none",
          "*:data-[slot=bubble-content]:rounded-none *:data-[slot=bubble-content]:bg-transparent *:data-[slot=bubble-content]:p-0",
          "[&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:text-foreground",
          // Theme
          "dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted/50"
        ),
        muted: cn(
          "*:data-[slot=bubble-content]:bg-muted",
          "[&>[data-slot=bubble-content]:is(button,a):hover]:bg-surface-tint-strong"
        ),
        outline: cn(
          "*:data-[slot=bubble-content]:border-border *:data-[slot=bubble-content]:bg-background",
          "[&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:text-foreground",
          // Theme
          "dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-input/30"
        ),
        secondary: cn(
          "*:data-[slot=bubble-content]:bg-secondary *:data-[slot=bubble-content]:text-secondary-foreground",
          "[&>[data-slot=bubble-content]:is(button,a):hover]:bg-surface-tint-strong"
        ),
        // Upstream derived this from the primary's hue via `oklch(from … calc(c*0.4) h)`.
        // This theme is achromatic (`--primary` is a neutral), so that maths collapsed
        // to the same grey as `muted`. Uses the theme's own tint tokens instead — a
        // stronger *value* step (10% vs muted's 5%), which is the distinction that
        // survives a palette with no accent hue. Hover goes to 15%, on the /5 grid.
        tinted: cn(
          "*:data-[slot=bubble-content]:bg-surface-tint-strong *:data-[slot=bubble-content]:text-foreground",
          "[&>[data-slot=bubble-content]:is(button,a):hover]:bg-foreground/15"
        ),
      },
    },
  }
);

export function Bubble({
  align = "start",
  className,
  variant = "default",
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof bubbleVariants> & {
    align?: "start" | "end";
  }): ReactElement {
  return (
    <div
      className={cn(bubbleVariants({ variant }), className)}
      data-align={align}
      data-slot="bubble"
      data-variant={variant}
      {...props}
    />
  );
}

export function BubbleContent({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "w-fit min-w-0 max-w-full overflow-hidden px-3 py-2",
      // Shape & Border
      "rounded-xl border border-transparent",
      // Typography
      "wrap-break-word text-sm leading-relaxed",
      // State
      "group-data-[align=end]/bubble:self-end",
      // Compound selectors
      "[button,a]:outline-none [button,a]:transition-colors [button]:text-left",
      "[button,a]:focus-visible:focus-ring [button,a]:focus-visible:border-ring",
      className
    ),
    "data-slot": "bubble-content",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
    state: {
      slot: "bubble-content",
    },
  });
}

const bubbleReactionsVariants = cva(
  cn(
    // Layout & Size
    "absolute z-10 flex w-fit shrink-0 items-center justify-center gap-1 px-2 py-1",
    // Shape & Border — the pill overlaps the bubble, so it needs a hard outline
    // to sit apart from it; a translucent fill alone dissolves into the bubble
    // behind. Upstream's `ring-3 ring-card` did that job but hardcoded `--card`,
    // leaving a mismatched halo on any other surface. `ring-background` tracks
    // the real page backdrop, and the glass fill (`bg-card/90 backdrop-blur-sm`,
    // the repo's compare-slider/fps/header idiom) keeps the edge from reading as
    // a flat cut-out.
    // `shadow-sm` adds lift so the pill separates even where ring ≈ bubble colour.
    "rounded-full bg-card/90 shadow-sm ring-3 ring-background backdrop-blur-sm",
    // Typography
    "text-sm leading-none",
    // State
    "has-[button]:p-0"
  ),
  {
    defaultVariants: {
      align: "end",
      side: "bottom",
    },
    variants: {
      align: {
        end: "right-3",
        start: "left-3",
      },
      // Offset is 85% rather than upstream's 75%: with a translucent fill the
      // overlapping sliver shows the bubble through it, so the pill needs to
      // clear the edge further to stay legible.
      side: {
        bottom: "bottom-0 translate-y-[85%]",
        top: "top-0 -translate-y-[85%]",
      },
    },
  }
);

export function BubbleReactions({
  align = "end",
  className,
  side = "bottom",
  ...props
}: ComponentProps<"div"> & {
  align?: "start" | "end";
  side?: "top" | "bottom";
}): ReactElement {
  return (
    <div
      className={cn(bubbleReactionsVariants({ align, side }), className)}
      data-align={align}
      data-side={side}
      data-slot="bubble-reactions"
      {...props}
    />
  );
}
