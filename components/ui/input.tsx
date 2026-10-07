"use client";

import { Input as _InputPrimitive } from "@base-ui/react/input";
import type {
  HTMLInputTypeAttribute,
  ReactElement,
  RefAttributes,
} from "react";

import {
  inputShellBase,
  inputShellHeight,
  inputShellState,
} from "~/ui/config/input-shell";
import type { FieldSizeWithNumber } from "~/ui/lib/ui-types";

import { cn } from "~/lib/cn";

/**
 * Inner classes for the single-line `<input>` element. The shell controls
 * height; the inner element fills it via `h-full`. Padding varies per size
 * tier. Exported so Mention's single-line contenteditable editor can share
 * the same padding/leading.
 */
export function inputInnerClass(
  opts: {
    size?: FieldSizeWithNumber;
    type?: HTMLInputTypeAttribute;
    className?: string;
  } = {}
): string {
  const { size = "default", type, className } = opts;
  return cn(
    // Layout & Size — fills shell width; height absorbed by the shell's
    // flex layout (inline-flex stretch in the input shell, items-center
    // in InputGroup).
    "w-full min-w-0 px-inset-3",
    // Shape & Border
    "rounded-inherit outline-none",
    // Typography
    "placeholder:text-placeholder",
    // Transitions
    "autofill-no-flash",
    // Size-specific padding (only sm tightens horizontal padding).
    size === "sm" && "px-inset-2.5",
    type === "search" &&
      "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
    type === "file" &&
      "cursor-pointer text-muted-foreground file:me-3 file:bg-transparent file:font-medium file:text-foreground file:text-sm",
    className
  );
}

export type InputProps = Omit<
  _InputPrimitive.Props & RefAttributes<HTMLInputElement>,
  "size"
> & {
  size?: FieldSizeWithNumber;
  unstyled?: boolean;
  nativeInput?: boolean;
};

export function Input({
  className,
  size = "default",
  unstyled = false,
  nativeInput = false,
  ...props
}: InputProps): ReactElement {
  const innerCls = inputInnerClass({ size, type: props.type });
  const ariaLabelFallback =
    (props["aria-label"] ?? props["aria-labelledby"])
      ? undefined
      : props.placeholder;
  return (
    <span
      className={
        cn(
          !unstyled && inputShellBase,
          !unstyled && inputShellState,
          !unstyled &&
            "has-[[type=file]]:cursor-pointer has-[[type=file]]:items-center has-[[type=file]]:hover:bg-accent",
          !unstyled && inputShellHeight(size),
          className
        ) || undefined
      }
      data-size={size}
      data-slot="input-control"
    >
      {nativeInput ? (
        <input
          aria-label={ariaLabelFallback}
          className={innerCls}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          {...props}
          style={typeof props.style === "function" ? undefined : props.style}
        />
      ) : (
        <_InputPrimitive
          aria-label={ariaLabelFallback}
          className={innerCls}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          {...props}
        />
      )}
    </span>
  );
}
export const InputPrimitive = _InputPrimitive;
