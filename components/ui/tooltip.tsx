"use client";

import { Tooltip as _TooltipPrimitive } from "@base-ui/react/tooltip";
import type { ReactElement } from "react";

import { popoverAnimationStates } from "~/ui/config/popover";

import { cn } from "~/lib/cn";

export const TooltipCreateHandle: typeof _TooltipPrimitive.createHandle =
  _TooltipPrimitive.createHandle;

export const TooltipProvider: typeof _TooltipPrimitive.Provider =
  _TooltipPrimitive.Provider;

export const Tooltip: typeof _TooltipPrimitive.Root = _TooltipPrimitive.Root;

export function TooltipTrigger(
  props: _TooltipPrimitive.Trigger.Props
): ReactElement {
  return <_TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

export function TooltipContent({
  className,
  align = "center",
  sideOffset = 4,
  side = "top",
  anchor,
  children,
  portalProps,
  ...props
}: _TooltipPrimitive.Popup.Props & {
  align?: _TooltipPrimitive.Positioner.Props["align"];
  side?: _TooltipPrimitive.Positioner.Props["side"];
  sideOffset?: _TooltipPrimitive.Positioner.Props["sideOffset"];
  anchor?: _TooltipPrimitive.Positioner.Props["anchor"];
  portalProps?: _TooltipPrimitive.Portal.Props;
}): ReactElement {
  return (
    <_TooltipPrimitive.Portal {...portalProps}>
      <_TooltipPrimitive.Positioner
        align={align}
        anchor={anchor}
        className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform] data-instant:transition-none"
        data-slot="tooltip-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <_TooltipPrimitive.Popup
          className={cn(
            // Layout & Size
            "relative flex h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin)",
            // Shape & Border
            "rounded-md border bg-popover shadow-md",
            // Typography
            "text-balance text-popover-foreground text-xs",
            // Transitions
            "transition-[width,height,scale,opacity]",
            // Pseudo-elements
            "before:pointer-events-none before:absolute before:inset-0",
            "surface-glow before:rounded-inset-md",
            // Data variants
            popoverAnimationStates,
            // Theme variants
            "not-dark:bg-clip-padding",
            className
          )}
          data-slot="tooltip-popup"
          {...props}
        >
          <_TooltipPrimitive.Viewport
            className={cn(
              // Layout & Size
              "relative size-full overflow-clip px-(--viewport-inline-padding) py-1 [--viewport-inline-padding:--spacing(2)]",
              // Data variants
              "data-instant:transition-none",
              // Child elements — current/previous viewport content sizing
              "**:data-current:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)]",
              "**:data-previous:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)]",
              "**:data-previous:truncate",
              // Child elements — opacity transitions on enter/exit
              "**:data-current:opacity-100 **:data-previous:opacity-100",
              "**:data-current:transition-opacity **:data-previous:transition-opacity",
              "**:data-current:data-ending-style:opacity-0 **:data-current:data-starting-style:opacity-0",
              "**:data-previous:data-ending-style:opacity-0 **:data-previous:data-starting-style:opacity-0"
            )}
            data-slot="tooltip-viewport"
          >
            {children}
          </_TooltipPrimitive.Viewport>
        </_TooltipPrimitive.Popup>
      </_TooltipPrimitive.Positioner>
    </_TooltipPrimitive.Portal>
  );
}

export const TooltipPrimitive = _TooltipPrimitive;
