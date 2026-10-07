"use client";

import { Toolbar as _ToolbarPrimitive } from "@base-ui/react/toolbar";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

const toolbarVariants = cva("relative flex gap-2", {
  defaultVariants: {
    variant: "default",
  },
  variants: {
    variant: {
      default: cn(
        "rounded-xl border bg-card not-dark:bg-clip-padding p-1 text-card-foreground"
      ),
      ghost: "",
    },
  },
});

export function Toolbar({
  className,
  variant,
  ...props
}: _ToolbarPrimitive.Root.Props &
  VariantProps<typeof toolbarVariants>): ReactElement {
  return (
    <_ToolbarPrimitive.Root
      className={cn(toolbarVariants({ variant }), className)}
      data-slot="toolbar"
      {...props}
    />
  );
}

export function ToolbarButton({
  className,
  ...props
}: _ToolbarPrimitive.Button.Props): ReactElement {
  return (
    <_ToolbarPrimitive.Button
      className={cn(
        // Layout & Size
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2",
        // Shape & Border
        "rounded-lg outline-none",
        // Typography
        "whitespace-nowrap font-medium text-sm",
        // Hover state
        "hover:bg-accent hover:text-accent-foreground",
        // Focus state
        "focus-visible:focus-ring",
        // Disabled state
        "disabled:disabled-state",
        // Child selectors
        "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
        "[&_svg]:shrink-0",
        className
      )}
      data-slot="toolbar-button"
      {...props}
    />
  );
}

export function ToolbarLink({
  className,
  ...props
}: _ToolbarPrimitive.Link.Props): ReactElement {
  return (
    <_ToolbarPrimitive.Link
      className={cn(
        // Layout & Size
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2",
        // Shape & Border
        "rounded-lg outline-none",
        // Typography
        "whitespace-nowrap font-medium text-sm underline-offset-4",
        // Hover state
        "hover:text-accent-foreground hover:underline",
        // Focus state
        "focus-visible:focus-ring",
        // Child selectors
        "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
        "[&_svg]:shrink-0",
        className
      )}
      data-slot="toolbar-link"
      {...props}
    />
  );
}

export function ToolbarInput({
  className,
  ...props
}: _ToolbarPrimitive.Input.Props): ReactElement {
  return (
    <_ToolbarPrimitive.Input
      className={cn(className)}
      data-slot="toolbar-input"
      {...props}
    />
  );
}

export function ToolbarGroup({
  className,
  ...props
}: _ToolbarPrimitive.Group.Props): ReactElement {
  return (
    <_ToolbarPrimitive.Group
      className={cn("flex items-center gap-1", className)}
      data-slot="toolbar-group"
      {...props}
    />
  );
}

export function ToolbarSeparator({
  className,
  ...props
}: _ToolbarPrimitive.Separator.Props): ReactElement {
  return (
    <_ToolbarPrimitive.Separator
      className={cn(
        // Layout & Size
        "shrink-0",
        // Shape & Border
        "bg-border",
        // Data variants
        "data-[orientation=horizontal]:my-0.5 data-[orientation=vertical]:my-1",
        "data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
        "data-[orientation=vertical]:w-px",
        "data-[orientation=vertical]:not-[[class^='h-']]:not-[[class*='_h-']]:self-stretch",
        className
      )}
      data-slot="toolbar-separator"
      {...props}
    />
  );
}
export const ToolbarPrimitive = _ToolbarPrimitive;
