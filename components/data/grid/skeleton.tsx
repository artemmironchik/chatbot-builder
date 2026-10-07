import type { ComponentProps } from "react";

import { Skeleton } from "~/ui/skeleton";

import { cn } from "~/lib/cn";

interface DivProps extends ComponentProps<"div"> {}

export function DataGridSkeleton({ className, ...props }: DivProps) {
  return (
    <div
      className={cn(
        "flex h-[calc(100svh-(--spacing(16)))] w-full flex-col gap-4 has-[>[data-slot=grid-skeleton-toolbar]]:h-[calc(100svh-(--spacing(20)))]",
        className
      )}
      data-slot="grid-skeleton"
      {...props}
    />
  );
}

interface DataGridSkeletonToolbarProps extends DivProps {
  actionCount?: number;
  align?: "start" | "center" | "end";
}

export function DataGridSkeletonToolbar({
  align = "end",
  actionCount = 4,
  className,
  ...props
}: DataGridSkeletonToolbarProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2",
        {
          "justify-center": align === "center",
          "justify-end": align === "end",
          "justify-start": align === "start",
        },
        className
      )}
      data-slot="grid-skeleton-toolbar"
      {...props}
    >
      {Array.from({ length: actionCount }).map((_, i) => (
        <Skeleton className="h-7 w-20 shrink-0" key={i} />
      ))}
    </div>
  );
}

export function DataGridSkeletonGrid({ className, ...props }: DivProps) {
  return (
    <Skeleton
      className={cn("flex-1", className)}
      data-slot="grid-skeleton-grid"
      {...props}
    />
  );
}
