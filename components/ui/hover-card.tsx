"use client";

import { PreviewCard as _PreviewCardPrimitive } from "@base-ui/react/preview-card";
import type { ReactElement } from "react";

import { popoverAnimation } from "~/ui/config/popover";

import { cn } from "~/lib/cn";

export const HoverCard: typeof _PreviewCardPrimitive.Root =
  _PreviewCardPrimitive.Root;

export function HoverCardTrigger({
  ...props
}: _PreviewCardPrimitive.Trigger.Props): ReactElement {
  return (
    <_PreviewCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
  );
}

export function HoverCardContent({
  className,
  children,
  align = "center",
  alignOffset,
  side,
  sideOffset = 4,
  anchor,
  portalProps,
  ...props
}: _PreviewCardPrimitive.Popup.Props & {
  align?: _PreviewCardPrimitive.Positioner.Props["align"];
  alignOffset?: _PreviewCardPrimitive.Positioner.Props["alignOffset"];
  side?: _PreviewCardPrimitive.Positioner.Props["side"];
  sideOffset?: _PreviewCardPrimitive.Positioner.Props["sideOffset"];
  anchor?: _PreviewCardPrimitive.Positioner.Props["anchor"];
  portalProps?: _PreviewCardPrimitive.Portal.Props;
}): ReactElement {
  return (
    <_PreviewCardPrimitive.Portal {...portalProps}>
      <_PreviewCardPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50"
        data-slot="hover-card-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <_PreviewCardPrimitive.Popup
          className={cn(
            "relative flex w-64 origin-(--transform-origin) p-4",
            "rounded-lg border bg-popover shadow-lg",
            "text-balance text-popover-foreground text-sm",
            popoverAnimation,
            "before:pointer-events-none before:absolute before:inset-0",
            "surface-glow before:rounded-inset-lg",
            "not-dark:bg-clip-padding",
            className
          )}
          data-slot="hover-card-content"
          {...props}
        >
          {children}
        </_PreviewCardPrimitive.Popup>
      </_PreviewCardPrimitive.Positioner>
    </_PreviewCardPrimitive.Portal>
  );
}

export const HoverCardPrimitive = _PreviewCardPrimitive;
