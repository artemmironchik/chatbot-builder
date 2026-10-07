"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, createContext, useContext, useId } from "react";

import { Input } from "~/ui/input";
import type { FieldSize, Orientation } from "~/ui/lib/ui-types";

import { cn } from "~/lib/cn";

const ROOT_NAME = "SegmentedInput";
const ITEM_NAME = "SegmentedInputItem";

interface SegmentedInputContextValue {
  disabled?: boolean;
  invalid?: boolean;
  orientation?: Orientation;
  required?: boolean;
  size?: FieldSize;
}

const SegmentedInputContext = createContext<SegmentedInputContextValue | null>(
  null
);

function useSegmentedInputContext(consumerName: string) {
  const context = useContext(SegmentedInputContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface SegmentedInputProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  disabled?: boolean;
  invalid?: boolean;
  orientation?: Orientation;
  required?: boolean;
  size?: FieldSize;
}

export function SegmentedInput(props: SegmentedInputProps) {
  const {
    size = "default",
    orientation = "horizontal",
    children,
    className,
    render,
    disabled,
    invalid,
    required,
    ...rootProps
  } = props;

  const contextValue: SegmentedInputContextValue = {
    disabled,
    invalid,
    orientation,
    required,
    size,
  };

  return (
    <SegmentedInputContext.Provider value={contextValue}>
      {useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(
          {
            "aria-orientation": orientation,
            children,
            className: cn(
              // inset-ring-* uses --tw-inset-ring-shadow (always inset) so it
              // can interpolate; outward ring from inputShellState is made
              // transparent to prevent double-ring on top/bottom edges.
              "flex *:ring-inset",
              orientation === "horizontal"
                ? [
                    "flex-row",
                    // Higher-specificity (0,2,0) child selectors override
                    // inputShellBase (0,1,0) reliably — same pattern as toggle-group
                    "*:not-first:rounded-s-none",
                    "*:not-last:rounded-e-none",
                    // Non-last items drop their end border; each non-first item's
                    // start border becomes the visible inner divider.
                    "*:not-last:border-e-0",
                    // Fix ::before pseudo rounding (0,2,1 > 0,1,1)
                    "*:not-first:before:rounded-s-none",
                    "*:not-last:before:rounded-e-none",
                  ]
                : [
                    "flex-col",
                    "*:not-first:rounded-t-none",
                    "*:not-last:rounded-b-none",
                    "*:not-last:border-b-0",
                    "*:not-first:before:rounded-t-none",
                    "*:not-last:before:rounded-b-none",
                  ],
              className
            ),
            role: "group",
          },
          rootProps
        ),
        render,
        state: {
          orientation,
          slot: "segmented-input",
          ...(disabled && { disabled: "" }),
          ...(invalid && { invalid: "" }),
          ...(required && { required: "" }),
        },
      })}
    </SegmentedInputContext.Provider>
  );
}

interface SegmentedInputItemProps
  extends ComponentProps<"input">,
    useRender.ComponentProps<"input"> {}

export function SegmentedInputItem(props: SegmentedInputItemProps) {
  const { render, className, disabled, required, id, ...inputProps } = props;
  const context = useSegmentedInputContext(ITEM_NAME);
  const autoId = useId();
  const inputId = id ?? autoId;

  const isDisabled = disabled ?? context.disabled;
  const isRequired = required ?? context.required;

  const renderedElement = useRender({
    defaultTagName: "input",
    props: mergeProps<"input">(
      {
        "aria-invalid": context.invalid,
        "aria-required": isRequired,
        className,
        disabled: isDisabled,
        id: inputId,
        required: isRequired,
      },
      inputProps
    ),
    render,
    state: {
      orientation: context.orientation,
      slot: "segmented-input-item",
      ...(isDisabled && { disabled: "" }),
      ...(context.invalid && { invalid: "" }),
      ...(isRequired && { required: "" }),
    },
  });

  if (render) {
    return renderedElement;
  }

  return (
    <Input
      aria-invalid={context.invalid}
      aria-required={isRequired}
      data-disabled={isDisabled ? "" : undefined}
      data-invalid={context.invalid ? "" : undefined}
      data-orientation={context.orientation}
      data-required={isRequired ? "" : undefined}
      data-slot="segmented-input-item"
      disabled={isDisabled}
      id={inputId}
      nativeInput
      required={isRequired}
      size={context.size}
      {...inputProps}
      className={className}
    />
  );
}
