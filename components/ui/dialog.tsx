"use client";

import { Dialog as _DialogPrimitive } from "@base-ui/react/dialog";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { XIcon } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "~/ui/button";
import { ScrollArea } from "~/ui/scroll-area";

import { cn } from "~/lib/cn";

export const DialogCreateHandle: typeof _DialogPrimitive.createHandle =
  _DialogPrimitive.createHandle;

export const Dialog: typeof _DialogPrimitive.Root = _DialogPrimitive.Root;

export const DialogPortal: typeof _DialogPrimitive.Portal =
  _DialogPrimitive.Portal;

export function DialogTrigger(
  props: _DialogPrimitive.Trigger.Props
): ReactElement {
  return <_DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

export function DialogClose(props: _DialogPrimitive.Close.Props): ReactElement {
  return <_DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export function DialogOverlay({
  className,
  ...props
}: _DialogPrimitive.Backdrop.Props): ReactElement {
  return (
    <_DialogPrimitive.Backdrop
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
      data-slot="dialog-backdrop"
      {...props}
    />
  );
}

export function DialogViewport({
  className,
  position = "default",
  ...props
}: _DialogPrimitive.Viewport.Props & {
  position?: "default" | "center";
}): ReactElement {
  return (
    <_DialogPrimitive.Viewport
      className={cn(
        // Layout & Size
        "fixed inset-0 z-50 grid justify-items-center p-4",
        position === "center"
          ? "grid-rows-[1fr_auto_1fr]"
          : "grid-rows-[1fr_auto_3fr]",
        className
      )}
      data-slot="dialog-viewport"
      {...props}
    />
  );
}

export function DialogContent({
  className,
  children,
  showCloseButton = true,
  bottomStickOnMobile = true,
  position = "default",
  closeProps,
  portalProps,
  ...props
}: _DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  bottomStickOnMobile?: boolean;
  position?: "default" | "center";
  closeProps?: _DialogPrimitive.Close.Props;
  portalProps?: _DialogPrimitive.Portal.Props;
}): ReactElement {
  return (
    <DialogPortal {...portalProps}>
      <DialogOverlay />
      <DialogViewport
        className={cn(
          bottomStickOnMobile &&
            "max-sm:grid-rows-[1fr_auto] max-sm:p-0 max-sm:pt-12"
        )}
        position={position}
      >
        <_DialogPrimitive.Popup
          className={cn(
            // Layout & Size
            "relative row-start-2 flex max-h-full min-h-0 w-full min-w-0 max-w-lg origin-center flex-col",
            // Shape & Border
            "rounded-2xl border bg-popover opacity-[calc(1-var(--nested-dialogs))] shadow-lg outline-none",
            // Typography
            "text-popover-foreground",
            // Transitions
            "transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform",
            // Pseudo-elements
            "before:pointer-events-none before:absolute before:inset-0",
            "surface-glow before:rounded-inset-2xl",
            // Data variants
            "data-ending-style:opacity-0 data-starting-style:opacity-0",
            // Responsive
            "sm:scale-[calc(1-0.1*var(--nested-dialogs))] sm:data-ending-style:scale-98",
            "sm:data-starting-style:scale-98",
            // Theme variants
            "not-dark:bg-clip-padding",
            bottomStickOnMobile &&
              "max-sm:max-w-none max-sm:origin-bottom max-sm:rounded-none max-sm:border-x-0 max-sm:border-t max-sm:border-b-0 max-sm:data-ending-style:translate-y-4 max-sm:data-starting-style:translate-y-4 max-sm:before:hidden max-sm:before:rounded-none",
            className
          )}
          data-slot="dialog-popup"
          {...props}
        >
          {children}
          {showCloseButton && (
            <_DialogPrimitive.Close
              aria-label="Close"
              className="absolute inset-e-2 top-2"
              render={<Button variant="ghost" />}
              {...closeProps}
            >
              <XIcon />
            </_DialogPrimitive.Close>
          )}
        </_DialogPrimitive.Popup>
      </DialogViewport>
    </DialogPortal>
  );
}

export function DialogHeader({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "flex flex-col gap-2 p-6 in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pb-3",
      // Responsive
      "max-sm:pb-4",
      className
    ),
    "data-slot": "dialog-header",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function DialogFooter({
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
      "sm:flex-row sm:justify-end sm:rounded-b-inset-2xl",
      variant === "default" && "border-t bg-muted/70 py-4",
      variant === "bare" &&
        "in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pt-3 pt-4 pb-6",
      className
    ),
    "data-slot": "dialog-footer",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function DialogTitle({
  className,
  ...props
}: _DialogPrimitive.Title.Props): ReactElement {
  return (
    <_DialogPrimitive.Title
      className={cn(
        "font-heading font-semibold text-xl leading-none",
        className
      )}
      data-slot="dialog-title"
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: _DialogPrimitive.Description.Props): ReactElement {
  return (
    <_DialogPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="dialog-description"
      {...props}
    />
  );
}

export function DialogPanel({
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
      "p-6 in-[[data-slot=dialog-popup]:has([data-slot=dialog-header])]:pt-1",
      "in-[[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t))]:pb-1",
      className
    ),
    "data-slot": "dialog-panel",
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

export const DialogPrimitive = _DialogPrimitive;
