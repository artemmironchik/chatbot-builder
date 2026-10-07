"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";
import { createContext, useContext } from "react";

import { inputShellBase } from "~/ui/config/input-shell";

import { cn } from "~/lib/cn";

type InputOTPSlotVariant = "default" | "connected";
const InputOTPVariantContext = createContext<InputOTPSlotVariant>("default");

export type InputOTPProps = OTPField.Root.Props;

export function InputOTP({ className, ...props }: InputOTPProps): ReactElement {
  return (
    <OTPField.Root
      aria-label={
        (props["aria-label"] ?? props["aria-labelledby"])
          ? undefined
          : "One-time code"
      }
      className={cn(
        // Layout & Size
        "flex items-center gap-2",
        // Disabled state
        "data-disabled:disabled-state data-disabled:**:data-[slot=input-otp-input]:shadow-none",
        "data-disabled:**:data-[slot=input-otp-input]:before:shadow-none!",
        className
      )}
      data-slot="input-otp"
      {...props}
    />
  );
}
export const inputOTPGroupVariants = cva("flex items-center", {
  defaultVariants: {
    size: "default",
    variant: "default",
  },
  variants: {
    size: {
      default: "",
      lg: "",
      sm: "",
    },
    variant: {
      connected: cn(
        "rounded-lg",
        "has-data-invalid:error-state has-data-invalid:ring-2"
      ),
      default: "gap-2",
    },
  },
});

export function InputOTPGroup({
  className,
  size,
  variant = "default",
  children,
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof inputOTPGroupVariants>): ReactElement {
  return (
    <InputOTPVariantContext value={variant ?? "default"}>
      <div
        className={cn(inputOTPGroupVariants({ size, variant }), className)}
        data-size={size}
        data-slot="input-otp-group"
        {...props}
      >
        {children}
      </div>
    </InputOTPVariantContext>
  );
}
export const inputOTPInputVariants = cva(
  cn(
    // Layout & Size
    "h-field-md w-field-md items-center justify-center",
    "in-[[data-slot=input-otp-group][data-size=sm]]:h-field-sm in-[[data-slot=input-otp-group][data-size=sm]]:w-field-sm",
    "in-[[data-slot=input-otp-group][data-size=lg]]:h-field-lg in-[[data-slot=input-otp-group][data-size=lg]]:w-field-lg",
    // Typography
    "text-center caret-transparent",
    "in-[[data-slot=input-otp-group][data-size=lg]]:text-lg",
    // Focus state — raise above neighbors so the focus ring is not clipped.
    "focus:z-10",
    // Selection
    "selection:bg-transparent",
    // Responsive — drop one tier at sm: viewport
    "sm:h-field-sm sm:w-field-sm",
    "sm:in-[[data-slot=input-otp-group][data-size=sm]]:h-field-xs sm:in-[[data-slot=input-otp-group][data-size=sm]]:w-field-xs",
    "sm:in-[[data-slot=input-otp-group][data-size=lg]]:h-field-md sm:in-[[data-slot=input-otp-group][data-size=lg]]:w-field-md",
    "sm:in-[[data-slot=input-otp-group][data-size=lg]]:text-base"
  ),
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        // Segmented look — slots share a single rounded border. No `::before`
        // highlight, no per-slot shell. First/last position handles outer
        // rounding; border-y/border-r builds the divider grid.
        connected: cn(
          "outline-none",
          "border-input border-y border-r",
          "first:rounded-l-lg first:border-l last:rounded-r-lg",
          "bg-background",
          // Focus
          "focus-visible:focus-ring focus-visible:border-ring",
          // Invalid — slot-level data-invalid + root aria-invalid cascade
          // error-state sets ring-destructive/20; ring-2 from focus-ring makes it visible on focus
          "data-invalid:error-state",
          "[[data-slot=input-otp][aria-invalid=true]_&]:error-state"
        ),
        // Standalone slots — full input shell per slot. Slot is its own focus
        // target AND reacts to ancestor [data-slot=input-otp][aria-invalid=true].
        default: cn(
          inputShellBase,
          "outline-none",
          // On invalid: clear shadow-glow (focus: ring-2 naturally overrides)
          "data-invalid:shadow-none",
          "[[data-slot=input-otp][aria-invalid=true]_&]:shadow-none",
          // Clear ::before highlight on focus and invalid
          "focus-visible:before:shadow-none data-invalid:before:shadow-none",
          "[[data-slot=input-otp][aria-invalid=true]_&]:before:shadow-none",
          // Focus ring
          "focus-visible:focus-ring focus-visible:border-ring",
          // Invalid — error-state sets ring-destructive/20; ring-2 from focus-ring makes it visible on focus
          "data-invalid:error-state",
          "[[data-slot=input-otp][aria-invalid=true]_&]:error-state"
        ),
      },
    },
  }
);

export function InputOTPInput({
  className,
  ...props
}: OTPField.Input.Props): ReactElement {
  const variant = useContext(InputOTPVariantContext);

  // Note: aria-label on OTPField.Input is ignored by Base UI (it emits a
  // dev warning). The OTPField.Root carries aria-label="One-time code" by
  // default; consumers can override by wrapping in a `<label>` or `Field.Label`.
  return (
    <OTPField.Input
      className={cn(inputOTPInputVariants({ variant }), className)}
      data-slot="input-otp-input"
      {...props}
    />
  );
}

export function InputOTPSeparator({
  className,
  ...props
}: OTPField.Separator.Props): ReactElement {
  return (
    <OTPField.Separator
      className={cn("flex items-center text-muted-foreground", className)}
      data-slot="input-otp-separator"
      {...props}
    >
      –
    </OTPField.Separator>
  );
}
export const OTPFieldPrimitive = OTPField;
