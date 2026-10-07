"use client";

import { Field as _FieldPrimitive } from "@base-ui/react/field";
import { mergeProps } from "@base-ui/react/merge-props";
import { cva, type VariantProps } from "class-variance-authority";
import type {
  ComponentProps,
  ComponentPropsWithoutRef,
  ReactElement,
  RefAttributes,
} from "react";

import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
import type { FieldSize } from "~/ui/lib/ui-types";

import { cn } from "~/lib/cn";

/**
 * Inner classes for a native `<textarea>` or a multiline contenteditable
 * surface sitting inside the input shell. Drives min-height, horizontal
 * + vertical padding, and (for native textareas) `field-sizing-content`.
 * Exported so Mention's multiline contenteditable editor can share the
 * same padding + min-height. Pass `fieldSizing: false` from non-textarea
 * callers to drop the `field-sizing-content` class.
 */
export const textareaInnerClass = cva(
  "min-h-17.5 w-full rounded-inherit px-inset-3 py-inset-1.5 outline-none placeholder:text-placeholder max-sm:min-h-20.5",
  {
    defaultVariants: { fieldSizing: true, size: "default" },
    variants: {
      fieldSizing: { false: "", true: "field-sizing-content" },
      size: {
        default: "",
        lg: "min-h-18.5 py-inset-2 max-sm:min-h-21.5",
        sm: "min-h-16.5 px-inset-2.5 py-inset-1 max-sm:min-h-19.5",
      },
    },
  }
);

const textareaVariants = cva("", {
  defaultVariants: { variant: "default" },
  variants: {
    variant: {
      // Forces single-line input height (34px default / 30px sm) — matches
      // inputShellHeight("default"). py-1 (4px) corrects the 2px overrun from
      // py-inset-1.5 (5px): line-height(24) + py(8) + border(2) = 34px.
      compact:
        "min-h-field-md min-w-0 overflow-y-auto overflow-x-hidden sm:min-h-field-sm [&_textarea]:min-h-0 [&_textarea]:resize-none [&_textarea]:py-1",
      default: "",
    },
  },
});

export type TextareaProps = ComponentPropsWithoutRef<"textarea"> &
  RefAttributes<HTMLTextAreaElement> &
  VariantProps<typeof textareaVariants> & {
    size?: FieldSize;
    unstyled?: boolean;
  };

export function Textarea({
  className,
  size = "default",
  variant,
  unstyled = false,
  ref,
  ...props
}: TextareaProps): ReactElement {
  return (
    <span
      className={
        cn(
          !unstyled && inputShellBase,
          !unstyled && inputShellState,
          textareaVariants({ variant }),
          className
        ) || undefined
      }
      data-size={size}
      data-slot="textarea-control"
    >
      <_FieldPrimitive.Control
        defaultValue={props.defaultValue}
        disabled={props.disabled}
        id={props.id}
        name={props.name}
        ref={ref}
        render={(defaultProps: ComponentProps<"textarea">) => (
          <textarea
            aria-label={
              (props["aria-label"] ?? props["aria-labelledby"])
                ? undefined
                : props.placeholder
            }
            className={textareaInnerClass({ size })}
            data-slot="textarea"
            {...mergeProps(defaultProps, props)}
          />
        )}
        value={props.value}
      />
    </span>
  );
}
export const FieldPrimitive = _FieldPrimitive;
