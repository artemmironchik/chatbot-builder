"use client";

import { ScrollArea as _ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export function ScrollArea({
  className,
  viewportClassName,
  children,
  scrollFade = false,
  scrollbarGutter = false,
  ...props
}: _ScrollAreaPrimitive.Root.Props & {
  scrollFade?: boolean;
  scrollbarGutter?: boolean;
  viewportClassName?: string;
}): ReactElement {
  return (
    <_ScrollAreaPrimitive.Root
      className={cn("size-full min-h-0", className)}
      {...props}
    >
      <_ScrollAreaPrimitive.Viewport
        className={cn(
          // Layout & Size
          "h-full",
          // Shape & Border
          "rounded-inherit outline-none",
          // Transitions
          "transition-shadows",
          // Focus state
          "focus-visible:focus-ring",
          // Data variants
          "data-has-overflow-y:overscroll-y-contain data-has-overflow-x:overscroll-x-contain",
          scrollFade &&
            "mask-t-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-start)))] mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))] mask-l-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-start)))] mask-r-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-end)))] [--fade-size:1.5rem]",
          scrollbarGutter &&
            "data-has-overflow-y:pe-2.5 data-has-overflow-x:pb-2.5",
          viewportClassName
        )}
        data-slot="scroll-area-viewport"
      >
        {children}
      </_ScrollAreaPrimitive.Viewport>
      <ScrollBar orientation="vertical" />
      <ScrollBar orientation="horizontal" />
      <_ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
    </_ScrollAreaPrimitive.Root>
  );
}

export function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: _ScrollAreaPrimitive.Scrollbar.Props): ReactElement {
  return (
    <_ScrollAreaPrimitive.Scrollbar
      className={cn(
        // Layout & Size
        "m-1 flex",
        // Shape & Border
        "opacity-0",
        // Transitions
        "transition-opacity delay-300",
        // Data variants
        "data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5",
        "data-[orientation=horizontal]:flex-col data-hovering:opacity-100 data-scrolling:opacity-100",
        "data-hovering:delay-0 data-scrolling:delay-0 data-hovering:duration-150",
        "data-scrolling:duration-150",
        className
      )}
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      {...props}
    >
      <_ScrollAreaPrimitive.Thumb
        className="relative flex-1 rounded-full bg-foreground/20"
        data-slot="scroll-area-thumb"
      />
    </_ScrollAreaPrimitive.Scrollbar>
  );
}
export const ScrollAreaPrimitive = _ScrollAreaPrimitive;
