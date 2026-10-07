import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";

import { cn } from "~/lib/cn";

const alertVariants = cva(
  cn(
    // Layout & Size
    "relative grid w-full items-start gap-x-2 gap-y-0.5 px-3.5 py-3",
    "has-[>svg]:has-data-[slot=alert-action]:grid-cols-[calc(var(--spacing)*4)_1fr_auto]",
    "has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr]",
    "has-data-[slot=alert-action]:grid-cols-[1fr_auto] has-[>svg]:gap-x-2",
    // Shape & Border
    "rounded-xl border",
    // Typography
    "text-card-foreground text-sm",
    // Child selectors
    "[&>svg]:h-lh [&>svg]:w-4"
  ),
  {
    compoundVariants: [
      {
        class:
          "bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90 [&>svg]:text-current",
        soft: true,
        variant: "error",
      },
      {
        class:
          "bg-card text-info *:data-[slot=alert-description]:text-info/90 [&>svg]:text-current",
        soft: true,
        variant: "info",
      },
      {
        class:
          "bg-card text-success *:data-[slot=alert-description]:text-success/90 [&>svg]:text-current",
        soft: true,
        variant: "success",
      },
      {
        class:
          "bg-card text-warning *:data-[slot=alert-description]:text-warning/90 [&>svg]:text-current",
        soft: true,
        variant: "warning",
      },
    ],
    defaultVariants: {
      soft: false,
      variant: "default",
    },
    variants: {
      soft: {
        false: "",
        true: "",
      },
      variant: {
        default: "bg-transparent [&>svg]:text-muted-foreground",
        error:
          "border-destructive/50 bg-destructive/5 [&>svg]:text-destructive",
        info: "border-info/30 bg-info/5 [&>svg]:text-info",
        success: "border-success/30 bg-success/5 [&>svg]:text-success",
        warning: "border-warning/30 bg-warning/5 [&>svg]:text-warning",
      },
    },
  }
);

export function Alert({
  className,
  soft,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof alertVariants>): ReactElement {
  return (
    <div
      className={cn(alertVariants({ soft, variant }), className)}
      data-slot="alert"
      role="alert"
      {...props}
    />
  );
}

export function AlertTitle({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn("font-medium [svg~&]:col-start-2", className)}
      data-slot="alert-title"
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 text-muted-foreground [svg~&]:col-start-2",
        className
      )}
      data-slot="alert-description"
      {...props}
    />
  );
}

export function AlertAction({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex gap-1",
        // Responsive
        "max-sm:col-start-2 max-sm:mt-2 sm:row-start-1 sm:row-end-3 sm:self-center",
        "sm:[[data-slot=alert-description]~&]:col-start-2 sm:[[data-slot=alert-title]~&]:col-start-2",
        "sm:[svg~&]:col-start-2 sm:[svg~[data-slot=alert-description]~&]:col-start-3",
        "sm:[svg~[data-slot=alert-title]~&]:col-start-3",
        className
      )}
      data-slot="alert-action"
      {...props}
    />
  );
}
