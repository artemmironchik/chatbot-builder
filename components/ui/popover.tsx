"use client";

import { Popover as _PopoverPrimitive } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import {
  type ComponentProps,
  cloneElement,
  createContext,
  type Dispatch,
  isValidElement,
  type ReactElement,
  type SetStateAction,
  useContext,
  useState,
} from "react";

import { popoverAnimation, popoverPositioner } from "~/ui/config/popover";

import { cn } from "~/lib/cn";

export const PopoverCreateHandle: typeof _PopoverPrimitive.createHandle =
  _PopoverPrimitive.createHandle;

// Anchor state (not ref) so Popup re-renders when the anchor element mounts
// — fixes late-mount race where anchor attaches after Popup resolves its anchor.
const PopoverAnchorContext = createContext<{
  anchor: Element | null;
  setAnchor: Dispatch<SetStateAction<Element | null>>;
} | null>(null);

export function Popover<Payload = unknown>(
  props: _PopoverPrimitive.Root.Props<Payload>
): ReactElement {
  const [anchor, setAnchor] = useState<Element | null>(null);
  return (
    <PopoverAnchorContext.Provider value={{ anchor, setAnchor }}>
      <_PopoverPrimitive.Root<Payload> {...props} />
    </PopoverAnchorContext.Provider>
  );
}

export function PopoverAnchor({
  render,
  children,
  ...props
}: ComponentProps<"div"> & {
  render?: ReactElement;
}): ReactElement {
  const ctx = useContext(PopoverAnchorContext);
  const callbackRef = (node: Element | null) => {
    ctx?.setAnchor(node);
  };

  if (render && isValidElement(render)) {
    const element = render as ReactElement<Record<string, unknown>>;
    return cloneElement(element, {
      "data-slot": "popover-anchor",
      ref: callbackRef,
      ...props,
      children:
        children ?? (element.props as { children?: ReactNode }).children,
    });
  }

  return (
    <div data-slot="popover-anchor" ref={callbackRef} {...props}>
      {children}
    </div>
  );
}

export function PopoverTrigger({
  className,
  children,
  ...props
}: _PopoverPrimitive.Trigger.Props): ReactElement {
  return (
    <_PopoverPrimitive.Trigger
      className={className}
      data-slot="popover-trigger"
      {...props}
    >
      {children}
    </_PopoverPrimitive.Trigger>
  );
}

export function PopoverContent({
  children,
  className,
  contentClassName,
  side = "bottom",
  align = "center",
  sideOffset = 4,
  alignOffset = 0,
  tooltipStyle = false,
  flush = false,
  anchor,
  portalProps,
  ...props
}: _PopoverPrimitive.Popup.Props & {
  /**
   * Classes for the inner content host (inside Viewport + Base UI's
   * `data-current` wrapper). Use for layout that affects the rendered
   * children: `space-y-*`, `gap-*`, `flex`, `grid`, `p-*`, etc.
   */
  contentClassName?: string;
  portalProps?: _PopoverPrimitive.Portal.Props;
  side?: _PopoverPrimitive.Positioner.Props["side"];
  align?: _PopoverPrimitive.Positioner.Props["align"];
  sideOffset?: _PopoverPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: _PopoverPrimitive.Positioner.Props["alignOffset"];
  tooltipStyle?: boolean;
  // Content fills the popup edge to edge: zeroes the Viewport padding and square-corners the Popup and its glow layer.
  flush?: boolean;
  anchor?: _PopoverPrimitive.Positioner.Props["anchor"];
}): ReactElement {
  const ctx = useContext(PopoverAnchorContext);
  const resolvedAnchor =
    anchor ??
    (ctx?.anchor as _PopoverPrimitive.Positioner.Props["anchor"] | null) ??
    undefined;
  return (
    <_PopoverPrimitive.Portal {...portalProps}>
      <_PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={resolvedAnchor}
        className={cn(
          "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)",
          popoverPositioner
        )}
        data-slot="popover-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <_PopoverPrimitive.Popup
          className={cn(
            // Layout & Size
            "relative flex h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin)",
            // Shape & Border
            "rounded-lg border bg-popover shadow-lg outline-none has-data-[slot=calendar]:rounded-xl",
            // Typography
            "text-popover-foreground",
            // Transitions + enter/exit animation
            popoverAnimation,
            // Pseudo-elements
            "before:pointer-events-none before:absolute before:inset-0",
            "surface-glow before:rounded-inset-lg has-data-[slot=calendar]:before:rounded-inset-xl",
            // Theme variants
            "not-dark:bg-clip-padding",
            tooltipStyle &&
              "w-fit text-balance rounded-md text-xs shadow-md before:rounded-inset-md",
            // The calendar-scoped pair matches the base's own calendar overrides so flush wins there too.
            flush &&
              "rounded-none before:rounded-none has-data-[slot=calendar]:rounded-none has-data-[slot=calendar]:before:rounded-none",
            // User className targets the outer Popup — where sizing and
            // chrome overrides naturally belong (w-*, h-*, max-w-*,
            // rounded-*, bg-*, shadow-*, border-*).
            className
          )}
          data-slot="popover-popup"
          {...props}
        >
          <_PopoverPrimitive.Viewport
            className={cn(
              // Layout & Size
              "relative size-full max-h-(--available-height) overflow-clip px-(--viewport-inline-padding) py-4",
              "has-data-[slot=calendar]:p-2 has-data-[slot=calendar]:[--viewport-inline-padding:--spacing(2)]",
              // Command hosts its own Input + List padding; remove Viewport's
              // inset so padding doesn't double-stack.
              "has-data-[slot=command-list]:p-0",
              // Data variants
              "data-instant:transition-none",
              // Layout & Size
              "[--viewport-inline-padding:--spacing(4)] **:data-current:data-ending-style:opacity-0",
              "**:data-current:data-starting-style:opacity-0 **:data-previous:data-ending-style:opacity-0",
              "**:data-previous:data-starting-style:opacity-0",
              "**:data-current:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)]",
              "**:data-previous:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)]",
              "**:data-current:opacity-100 **:data-previous:opacity-100 **:data-current:transition-opacity",
              "**:data-previous:transition-opacity",
              tooltipStyle
                ? "py-1 [--viewport-inline-padding:--spacing(2)]"
                : "not-data-transitioning:overflow-y-auto",
              flush &&
                "p-0 [--viewport-inline-padding:--spacing(0)] has-data-[slot=calendar]:p-0 has-data-[slot=calendar]:[--viewport-inline-padding:--spacing(0)]"
            )}
            data-slot="popover-viewport"
          >
            {/* Base UI wraps Viewport children in an internal
                `<div data-current>` for step-transitions. This inner wrapper
                sits inside it, so `contentClassName` targets the actual
                content host — space-y-*, gap-*, flex/grid, padding overrides
                all land on the real parent of user children. */}
            <div
              className={cn("w-full", contentClassName)}
              data-slot="popover-body"
            >
              {children}
            </div>
          </_PopoverPrimitive.Viewport>
        </_PopoverPrimitive.Popup>
      </_PopoverPrimitive.Positioner>
    </_PopoverPrimitive.Portal>
  );
}

export function PopoverClose({
  ...props
}: _PopoverPrimitive.Close.Props): ReactElement {
  return <_PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

export function PopoverTitle({
  className,
  ...props
}: _PopoverPrimitive.Title.Props): ReactElement {
  return (
    <_PopoverPrimitive.Title
      className={cn("font-semibold text-lg leading-none", className)}
      data-slot="popover-title"
      {...props}
    />
  );
}

export function PopoverDescription({
  className,
  ...props
}: _PopoverPrimitive.Description.Props): ReactElement {
  return (
    <_PopoverPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="popover-description"
      {...props}
    />
  );
}

export const PopoverPrimitive = _PopoverPrimitive;
