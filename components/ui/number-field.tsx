"use client";

import { NumberField as _NumberFieldPrimitive } from "@base-ui/react/number-field";
import { MinusIcon, PlusIcon } from "lucide-react";
import {
  type ComponentProps,
  type Context,
  createContext,
  type ReactElement,
  useContext,
  useId,
} from "react";

import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
import {
  touchTarget,
  triggerIcons,
  triggerIconsStatic,
} from "~/ui/config/interaction";
import { Label } from "~/ui/label";
import type { FieldSize } from "~/ui/lib/ui-types";

import { cn } from "~/lib/cn";

export const NumberFieldContext: Context<{
  fieldId: string;
} | null> = createContext<{
  fieldId: string;
} | null>(null);

export type NumberFieldRootProps = _NumberFieldPrimitive.Root.Props & {
  size?: FieldSize;
};

export function NumberField({
  id,
  className,
  size = "default",
  ...props
}: NumberFieldRootProps): ReactElement {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <NumberFieldContext.Provider value={{ fieldId }}>
      <_NumberFieldPrimitive.Root
        className={cn("flex w-full flex-col items-start gap-2", className)}
        data-size={size}
        data-slot="number-field"
        id={fieldId}
        {...props}
      />
    </NumberFieldContext.Provider>
  );
}

export function NumberFieldGroup({
  className,
  ...props
}: _NumberFieldPrimitive.Group.Props): ReactElement {
  return (
    <_NumberFieldPrimitive.Group
      className={cn(
        inputShellBase,
        inputShellState,
        // Layout & Size — outer height tracks `--spacing-field-*` (border-box).
        "h-field-md justify-between sm:h-field-sm",
        "in-data-[size=sm]:h-field-sm sm:in-data-[size=sm]:h-field-xs",
        "in-data-[size=lg]:h-field-lg sm:in-data-[size=lg]:h-field-md",
        // Child selectors — increment/decrement icon sizing.
        triggerIcons,
        triggerIconsStatic,
        className
      )}
      data-slot="number-field-group"
      {...props}
    />
  );
}

export function NumberFieldDecrement({
  className,
  ...props
}: _NumberFieldPrimitive.Decrement.Props): ReactElement {
  return (
    <_NumberFieldPrimitive.Decrement
      className={cn(
        // Layout & Size
        "relative flex shrink-0 cursor-pointer items-center justify-center px-inset-3",
        // Shape & Border
        "rounded-s-inset-lg",
        // Transitions
        "transition-colors",
        // Pointer/Touch
        touchTarget,
        // Hover state
        "hover:bg-accent",
        // Data variants
        "in-data-[size=sm]:px-inset-2.5",
        className
      )}
      data-slot="number-field-decrement"
      {...props}
    >
      <MinusIcon />
    </_NumberFieldPrimitive.Decrement>
  );
}

export function NumberFieldIncrement({
  className,
  ...props
}: _NumberFieldPrimitive.Increment.Props): ReactElement {
  return (
    <_NumberFieldPrimitive.Increment
      className={cn(
        // Layout & Size
        "relative flex shrink-0 cursor-pointer items-center justify-center px-inset-3",
        // Shape & Border
        "rounded-e-inset-lg",
        // Transitions
        "transition-colors",
        // Pointer/Touch
        touchTarget,
        // Hover state
        "hover:bg-accent",
        // Data variants
        "in-data-[size=sm]:px-inset-2.5",
        className
      )}
      data-slot="number-field-increment"
      {...props}
    >
      <PlusIcon />
    </_NumberFieldPrimitive.Increment>
  );
}

export type NumberFieldInputProps = _NumberFieldPrimitive.Input.Props;

export function NumberFieldInput({
  className,
  ...props
}: NumberFieldInputProps): ReactElement {
  return (
    <_NumberFieldPrimitive.Input
      aria-label={
        (props["aria-label"] ?? props["aria-labelledby"])
          ? undefined
          : props.placeholder
      }
      className={cn(
        // Layout & Size — outer height lives on the group shell; input
        // sits naturally in the group's flex layout (items default).
        "w-full min-w-0 grow px-inset-3",
        "in-data-[size=sm]:px-inset-2.5",
        // Shape & Border
        "bg-transparent outline-none",
        // Typography
        "text-center",
        // Typography & Transitions
        "autofill-no-flash tabular-nums",
        className
      )}
      data-slot="number-field-input"
      {...props}
    />
  );
}

export function NumberFieldScrubArea({
  className,
  label,
  ...props
}: _NumberFieldPrimitive.ScrubArea.Props & {
  label: string;
}): ReactElement {
  const context = useContext(NumberFieldContext);

  if (!context) {
    throw new Error(
      "NumberFieldScrubArea must be used within a NumberField component for accessibility."
    );
  }

  return (
    <_NumberFieldPrimitive.ScrubArea
      className={cn("flex cursor-ew-resize", className)}
      data-slot="number-field-scrub-area"
      {...props}
    >
      <Label className="cursor-ew-resize" htmlFor={context.fieldId}>
        {label}
      </Label>
      <_NumberFieldPrimitive.ScrubAreaCursor className="drop-shadow-(--drop-shadow-cursor) filter">
        <CursorGrowIcon />
      </_NumberFieldPrimitive.ScrubAreaCursor>
    </_NumberFieldPrimitive.ScrubArea>
  );
}

export function CursorGrowIcon(props: ComponentProps<"svg">): ReactElement {
  return (
    <svg
      aria-hidden="true"
      fill="black"
      height="14"
      stroke="white"
      viewBox="0 0 24 14"
      width="26"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z" />
    </svg>
  );
}
export const NumberFieldPrimitive = _NumberFieldPrimitive;
