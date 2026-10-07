"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type {
  ComponentProps,
  ReactElement,
  MouseEvent as ReactMouseEvent,
} from "react";

import { Button, type ButtonProps } from "~/ui/button";
import { inputShellBase } from "~/ui/config/input-shell";
import { Input, type InputProps } from "~/ui/input";
import { Textarea, type TextareaProps } from "~/ui/textarea";

import { cn } from "~/lib/cn";

const inputGroupVariants = cva(
  cn(
    inputShellBase,
    // Focus — scoped to input/textarea; button focus inside must NOT light the shell
    "has-[input:focus-visible]:focus-ring has-[input:focus-visible]:border-ring",
    "has-[textarea:focus-visible]:focus-ring has-[textarea:focus-visible]:border-ring",
    // Clear ::before glow on focus/invalid
    "has-[input:focus-visible]:before:shadow-none has-[textarea:focus-visible]:before:shadow-none",
    "has-[input[aria-invalid=true]]:before:shadow-none has-[textarea[aria-invalid=true]]:before:shadow-none",
    // Invalid
    "has-[input[aria-invalid=true]]:error-state has-[textarea[aria-invalid=true]]:error-state",
    // Disabled — opacity only (inner controls handle pointer-events themselves)
    "has-[input:disabled]:opacity-[var(--opacity-disabled)] has-[textarea:disabled]:opacity-[var(--opacity-disabled)]",
    // Layout & Size — outer height tracks `--spacing-field-*` (border-box).
    // Wrapped `<Input unstyled>` uses `display: contents`, so the inner
    // `<input>`'s `h-full` resolves against this group height.
    "min-w-0 items-center",
    "has-[textarea]:h-auto has-data-[align=block-end]:h-auto has-data-[align=block-start]:h-auto",
    "has-data-[align=block-end]:flex-col has-data-[align=block-start]:flex-col",
    // Pseudo-elements — hide inner `::before` on nested input/textarea
    // controls (the group's own ::before paints the highlight).
    "*:[[data-slot=input-control],[data-slot=textarea-control]]:before:hidden",
    // Child selectors
    "*:[[data-slot=input-control],[data-slot=textarea-control]]:contents",
    // Pass border-radius to inner input/textarea so Chrome autofill bg is clipped
    "*:[[data-slot=input-control],[data-slot=textarea-control]]:rounded-lg",
    // Child selectors — addon-aware input padding.
    "has-data-[align=inline-start]:**:[[data-size=sm]_input]:ps-1.5",
    "has-data-[align=inline-end]:**:[[data-size=sm]_input]:pe-1.5",
    "**:[input]:h-full has-[[data-align=block-start],[data-align=block-end]]:**:[input]:h-auto",
    "has-data-[align=inline-start]:**:[input]:ps-2 has-data-[align=inline-end]:**:[input]:pe-2",
    "has-data-[align=block-end]:**:[input]:pt-1.5 has-data-[align=block-start]:**:[input]:pb-1.5",
    "**:[textarea]:min-h-20.5 **:[textarea]:resize-none **:[textarea]:py-inset-3",
    "**:[textarea]:max-sm:min-h-23.5 **:[textarea_button]:rounded-inset-md"
  ),
  {
    defaultVariants: { size: "default" },
    variants: {
      size: {
        default: "h-field-md sm:h-field-sm",
        lg: "h-field-lg sm:h-field-md",
        sm: "h-field-sm sm:h-field-xs",
      },
    },
  }
);

const inputGroupAddonVariants = cva(
  cn(
    // Layout & Size
    "flex h-auto cursor-text select-none items-center justify-center gap-2",
    "in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-'])]:size-4.5",
    // Typography
    "leading-none",
    // Child selectors
    "[&>kbd]:rounded-xs",
    "not-has-[button]:**:[svg:not([class*='opacity-'])]:opacity-80",
    // Responsive
    "sm:in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-'])]:size-4"
  ),
  {
    defaultVariants: {
      align: "inline-start",
    },
    variants: {
      align: {
        "block-end": cn(
          // Layout & Size
          "order-last w-full justify-start px-inset-3 pb-inset-3",
          // Compound selectors
          "[.border-t]:pt-inset-3 [[data-size=sm]+&]:px-inset-2.5"
        ),
        "block-start": cn(
          // Layout & Size
          "order-first w-full justify-start px-inset-3 pt-inset-3",
          // Compound selectors
          "[.border-b]:pb-inset-3 [[data-size=sm]+&]:px-inset-2.5"
        ),
        "inline-end": cn(
          // Layout & Size
          "order-last pe-inset-3 has-[>kbd:last-child]:me-[-0.35rem]",
          // Compound selectors
          "[[data-size=sm]+&]:pe-inset-2.5",
          // Child selectors
          "has-[>:last-child[data-slot=badge]]:-me-1.5 has-[>button]:-me-2"
        ),
        "inline-start": cn(
          // Layout & Size
          "order-first ps-inset-3 has-[>kbd:last-child]:ms-[-0.35rem]",
          // Compound selectors
          "[[data-size=sm]+&]:ps-inset-2.5",
          // Child selectors
          "has-[>:last-child[data-slot=badge]]:-ms-1.5 has-[>button]:-ms-2"
        ),
      },
    },
  }
);

export function InputGroup({
  className,
  size,
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof inputGroupVariants>): ReactElement {
  return (
    <div
      className={cn(inputGroupVariants({ size }), className)}
      data-size={size}
      data-slot="input-group"
      role="group"
      {...props}
    />
  );
}

export function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof inputGroupAddonVariants>): ReactElement {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: onMouseDown forwards focus to sibling input
    <div
      className={cn(inputGroupAddonVariants({ align }), className)}
      data-align={align}
      data-slot="input-group-addon"
      onMouseDown={(e: ReactMouseEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement;
        const isInteractive = target.closest(
          "button, a, input, select, textarea, [role='button'], [role='combobox'], [role='listbox'], [data-slot='select-trigger']"
        );
        if (isInteractive) return;
        e.preventDefault();
        const parent = e.currentTarget.parentElement;
        const input = parent?.querySelector<
          HTMLInputElement | HTMLTextAreaElement
        >("input, textarea");
        if (input && !parent?.querySelector("input:focus, textarea:focus")) {
          input.focus();
        }
      }}
      role="presentation"
      {...props}
    />
  );
}

export function InputGroupText({
  className,
  ...props
}: ComponentProps<"span">): ReactElement {
  return (
    <span
      className={cn(
        // Layout & Size
        "flex items-center gap-2",
        "in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-'])]:size-4.5",
        // Typography
        "line-clamp-1 whitespace-nowrap text-muted-foreground leading-none",
        // Child selectors
        "[&_svg]:pointer-events-none",
        // Responsive
        "sm:in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  );
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-sm shadow-none",
  {
    defaultVariants: {
      size: "xs",
    },
    variants: {
      size: {
        sm: "",
        xs: "h-7 gap-1 rounded-sm px-1.5 sm:h-6 [&>svg:not([class*='size-'])]:size-3.5",
      },
    },
  }
);

export function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<ButtonProps, "size" | "type"> &
  VariantProps<typeof inputGroupButtonVariants> & {
    type?: "button" | "submit" | "reset";
  }): ReactElement {
  return (
    <Button
      className={cn(inputGroupButtonVariants({ size }), className)}
      data-size={size}
      render={<button type={type} />}
      variant={variant}
      {...props}
    />
  );
}

export function InputGroupInput({
  className,
  ...props
}: InputProps): ReactElement {
  return <Input className={className} unstyled {...props} />;
}

export function InputGroupTextarea({
  className,
  ...props
}: TextareaProps): ReactElement {
  return <Textarea className={className} unstyled {...props} />;
}
