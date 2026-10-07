import type { ComponentProps, ReactElement } from "react";

import { cn } from "~/lib/cn";

/**
 * Skeleton animation is NOT defined per-component — it's controlled globally
 * via a `data-skeleton` attribute on any ancestor (e.g. `<html>` or a wrapper):
 *
 * - Default (no attr / `data-skeleton="shimmer"`): gradient shimmer animation
 * - `data-skeleton="pulse"` on any ancestor: simple opacity pulse (shadcn style)
 *
 * This lets you swap the skeleton animation style app-wide from a single place.
 */
export function Skeleton({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Base
        "rounded-sm",
        // Default: shimmer gradient animation
        "animate-skeleton motion-reduce:animate-none",
        "[--skeleton-highlight:var(--color-muted)]",
        "[background:linear-gradient(120deg,transparent_40%,var(--skeleton-highlight),transparent_60%)_var(--color-muted)_0_0/200%_100%_fixed]",
        // Ancestor `data-skeleton="pulse"` switches to opacity pulse (shadcn style)
        "skeleton-pulse:animate-pulse skeleton-pulse:bg-muted skeleton-pulse:bg-none",
        "motion-reduce:skeleton-pulse:animate-none",
        className
      )}
      data-slot="skeleton"
      {...props}
    />
  );
}
