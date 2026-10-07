"use client";

import { AlertDialog as _AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import type { ComponentProps, ReactElement } from "react";

import { Button, type ButtonProps } from "~/ui/button";

import { cn } from "~/lib/cn";

export const AlertDialogCreateHandle: typeof _AlertDialogPrimitive.createHandle =
  _AlertDialogPrimitive.createHandle;

export const AlertDialog: typeof _AlertDialogPrimitive.Root =
  _AlertDialogPrimitive.Root;

export const AlertDialogPortal: typeof _AlertDialogPrimitive.Portal =
  _AlertDialogPrimitive.Portal;

export function AlertDialogTrigger(
  props: _AlertDialogPrimitive.Trigger.Props
): ReactElement {
  return (
    <_AlertDialogPrimitive.Trigger
      data-slot="alert-dialog-trigger"
      {...props}
    />
  );
}

export function AlertDialogBackdrop({
  className,
  ...props
}: _AlertDialogPrimitive.Backdrop.Props): ReactElement {
  return (
    <_AlertDialogPrimitive.Backdrop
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
      data-slot="alert-dialog-backdrop"
      {...props}
    />
  );
}

export function AlertDialogViewport({
  className,
  ...props
}: _AlertDialogPrimitive.Viewport.Props): ReactElement {
  return (
    <_AlertDialogPrimitive.Viewport
      className={cn(
        "fixed inset-0 z-50 grid grid-rows-[1fr_auto_3fr] justify-items-center p-4",
        className
      )}
      data-slot="alert-dialog-viewport"
      {...props}
    />
  );
}

export function AlertDialogPopup({
  className,
  bottomStickOnMobile = true,
  portalProps,
  ...props
}: _AlertDialogPrimitive.Popup.Props & {
  bottomStickOnMobile?: boolean;
  portalProps?: _AlertDialogPrimitive.Portal.Props;
}): ReactElement {
  return (
    <AlertDialogPortal {...portalProps}>
      <AlertDialogBackdrop />
      <AlertDialogViewport
        className={cn(
          bottomStickOnMobile &&
            "max-sm:grid-rows-[1fr_auto] max-sm:p-0 max-sm:pt-12"
        )}
      >
        <_AlertDialogPrimitive.Popup
          className={cn(
            // Layout & Size
            "relative row-start-2 flex max-h-full min-h-0 w-full min-w-0 max-w-lg origin-center flex-col",
            // Shape & Border
            "rounded-2xl border bg-popover opacity-[calc(1-var(--nested-dialogs))] shadow-lg",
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
              cn(
                // Pseudo-elements
                "max-sm:before:hidden max-sm:before:rounded-none",
                // Responsive
                "max-sm:max-w-none max-sm:origin-bottom max-sm:rounded-none max-sm:border-x-0 max-sm:border-t",
                "max-sm:border-b-0 max-sm:data-ending-style:translate-y-4",
                "max-sm:data-starting-style:translate-y-4"
              ),
            className
          )}
          data-slot="alert-dialog-popup"
          {...props}
        />
      </AlertDialogViewport>
    </AlertDialogPortal>
  );
}

export function AlertDialogHeader({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 p-6 text-center max-sm:pb-4 sm:text-left",
        className
      )}
      data-slot="alert-dialog-header"
      {...props}
    />
  );
}

export function AlertDialogFooter({
  className,
  variant = "default",
  ...props
}: ComponentProps<"div"> & {
  variant?: "default" | "bare";
}): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex flex-col-reverse gap-2 px-6",
        // Responsive
        "sm:flex-row sm:justify-end sm:rounded-b-inset-2xl",
        variant === "default" && "border-t bg-muted/70 py-4",
        variant === "bare" && "pb-6",
        className
      )}
      data-slot="alert-dialog-footer"
      {...props}
    />
  );
}

export function AlertDialogTitle({
  className,
  ...props
}: _AlertDialogPrimitive.Title.Props): ReactElement {
  return (
    <_AlertDialogPrimitive.Title
      className={cn(
        "font-heading font-semibold text-xl leading-none",
        className
      )}
      data-slot="alert-dialog-title"
      {...props}
    />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: _AlertDialogPrimitive.Description.Props): ReactElement {
  return (
    <_AlertDialogPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="alert-dialog-description"
      {...props}
    />
  );
}

export function AlertDialogMedia({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "mb-2 inline-flex size-10 items-center justify-center",
        // Shape & Border
        "rounded-md bg-muted",
        // Child selectors
        "*:[svg:not([class*='size-'])]:size-6",
        className
      )}
      data-slot="alert-dialog-media"
      {...props}
    />
  );
}

export function AlertDialogAction({
  className,
  ...props
}: ButtonProps): ReactElement {
  return (
    <Button
      className={cn(className)}
      data-slot="alert-dialog-action"
      {...props}
    />
  );
}

export function AlertDialogCancel({
  className,
  variant = "outline",
  size = "default",
  ...props
}: _AlertDialogPrimitive.Close.Props &
  Pick<ButtonProps, "variant" | "size">): ReactElement {
  return (
    <_AlertDialogPrimitive.Close
      className={cn(className)}
      data-slot="alert-dialog-cancel"
      render={<Button size={size} variant={variant} />}
      {...props}
    />
  );
}

export function AlertDialogClose(
  props: _AlertDialogPrimitive.Close.Props
): ReactElement {
  return (
    <_AlertDialogPrimitive.Close data-slot="alert-dialog-close" {...props} />
  );
}

export const AlertDialogOverlay = AlertDialogBackdrop;
export const AlertDialogContent = AlertDialogPopup;
export const AlertDialogPrimitive = _AlertDialogPrimitive;
