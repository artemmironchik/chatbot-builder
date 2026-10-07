"use client";

import { Dialog as _SheetPrimitive } from "@base-ui/react/dialog";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { XIcon } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "~/ui/button";
import { ScrollArea } from "~/ui/scroll-area";

import { cn } from "~/lib/cn";

export const Sheet: typeof _SheetPrimitive.Root = _SheetPrimitive.Root;

export const SheetPortal: typeof _SheetPrimitive.Portal =
  _SheetPrimitive.Portal;

export function SheetTrigger(
  props: _SheetPrimitive.Trigger.Props
): ReactElement {
  return <_SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

export function SheetClose(props: _SheetPrimitive.Close.Props): ReactElement {
  return <_SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

export function SheetBackdrop({
  className,
  ...props
}: _SheetPrimitive.Backdrop.Props): ReactElement {
  return (
    <_SheetPrimitive.Backdrop
      className={cn(
        // Layout & Size
        "fixed inset-0 z-50",
        // Shape & Border
        "bg-overlay backdrop-blur-sm",
        // Transitions
        "transition-opacity duration-200",
        // Data variants
        "data-ending-style:opacity-0 data-starting-style:opacity-0",
        className
      )}
      data-slot="sheet-backdrop"
      {...props}
    />
  );
}

export function SheetViewport({
  className,
  side,
  variant = "default",
  ...props
}: _SheetPrimitive.Viewport.Props & {
  side?: "right" | "left" | "top" | "bottom";
  variant?: "default" | "inset";
}): ReactElement {
  return (
    <_SheetPrimitive.Viewport
      className={cn(
        "fixed inset-0 z-50 grid",
        side === "bottom" && "grid grid-rows-[1fr_auto] pt-12",
        side === "top" && "grid grid-rows-[auto_1fr] pb-12",
        side === "left" && "flex justify-start",
        side === "right" && "flex justify-end",
        variant === "inset" && "sm:p-4",
        className
      )}
      data-slot="sheet-viewport"
      {...props}
    />
  );
}

export function SheetPopup({
  className,
  children,
  showCloseButton = true,
  side = "right",
  variant = "default",
  closeProps,
  portalProps,
  ...props
}: _SheetPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  side?: "right" | "left" | "top" | "bottom";
  variant?: "default" | "inset";
  closeProps?: _SheetPrimitive.Close.Props;
  portalProps?: _SheetPrimitive.Portal.Props;
}): ReactElement {
  return (
    <SheetPortal {...portalProps}>
      <SheetBackdrop />
      <SheetViewport side={side} variant={variant}>
        <_SheetPrimitive.Popup
          className={cn(
            // Layout & Size
            "relative flex max-h-full min-h-0 w-full min-w-0 flex-col",
            // Shape & Border
            "bg-popover shadow-lg",
            // Typography
            "text-popover-foreground",
            // Transitions
            "transition-[opacity,translate] duration-200 ease-in-out will-change-transform",
            // Pseudo-elements
            "surface-glow before:pointer-events-none before:absolute before:inset-0",
            "max-sm:before:hidden",
            // Data variants
            "data-ending-style:opacity-0 data-starting-style:opacity-0",
            // Theme variants
            "not-dark:bg-clip-padding",
            side === "bottom" &&
              "row-start-2 border-t data-ending-style:translate-y-8 data-starting-style:translate-y-8",
            side === "top" &&
              "border-b data-ending-style:-translate-y-8 data-starting-style:-translate-y-8",
            side === "left" &&
              "w-fill-safe max-w-md border-e data-ending-style:-translate-x-8 data-starting-style:-translate-x-8",
            side === "right" &&
              "col-start-2 w-fill-safe max-w-md border-s data-ending-style:translate-x-8 data-starting-style:translate-x-8",
            variant === "inset" &&
              "before:hidden sm:rounded-2xl sm:border sm:before:rounded-inset-2xl sm:**:data-[slot=sheet-footer]:rounded-b-inset-2xl",
            className
          )}
          data-slot="sheet-popup"
          {...props}
        >
          {children}
          {showCloseButton && (
            <_SheetPrimitive.Close
              aria-label="Close"
              className="absolute inset-e-2 top-2"
              render={<Button variant="ghost" />}
              {...closeProps}
            >
              <XIcon />
            </_SheetPrimitive.Close>
          )}
        </_SheetPrimitive.Popup>
      </SheetViewport>
    </SheetPortal>
  );
}

export function SheetHeader({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "flex flex-col gap-2 p-6 in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pb-3",
      // Responsive
      "max-sm:pb-4",
      className
    ),
    "data-slot": "sheet-header",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function SheetFooter({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  variant?: "default" | "bare";
}): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "flex flex-col-reverse gap-2 px-6",
      // Responsive
      "sm:flex-row sm:justify-end",
      variant === "default" && "border-t bg-muted/70 py-4",
      variant === "bare" &&
        "in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pt-3 pt-4 pb-6",
      className
    ),
    "data-slot": "sheet-footer",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function SheetTitle({
  className,
  ...props
}: _SheetPrimitive.Title.Props): ReactElement {
  return (
    <_SheetPrimitive.Title
      className={cn(
        "font-heading font-semibold text-xl leading-none",
        className
      )}
      data-slot="sheet-title"
      {...props}
    />
  );
}

export function SheetDescription({
  className,
  ...props
}: _SheetPrimitive.Description.Props): ReactElement {
  return (
    <_SheetPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="sheet-description"
      {...props}
    />
  );
}

export function SheetPanel({
  className,
  scrollFade = true,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  scrollFade?: boolean;
}): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "p-6 in-[[data-slot=sheet-popup]:has([data-slot=sheet-header])]:pt-1",
      "in-[[data-slot=sheet-popup]:has([data-slot=sheet-footer]:not(.border-t))]:pb-1",
      className
    ),
    "data-slot": "sheet-panel",
  };

  return (
    <ScrollArea scrollFade={scrollFade}>
      {useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(defaultProps, props),
        render,
      })}
    </ScrollArea>
  );
}

export const SheetOverlay = SheetBackdrop;
export const SheetContent = SheetPopup;
export const SheetPrimitive = _SheetPrimitive;
