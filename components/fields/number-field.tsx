"use client";

import type { ReactElement, ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  type NumberFieldInputProps,
  NumberField as NumberFieldPrimitive,
  type NumberFieldRootProps,
} from "~/ui/number-field";

/**
 * Top-level props spread onto the `NumberField` root. Inner
 * `NumberFieldInput` styling is exposed via the nested `inputProps` slot
 * because the wrapper renders both elements distinctly.
 *
 * For a custom inner layout, compose your own field with `FieldRoot`
 * from `~/components/fields/field-root` directly, OR pass `children` that
 * include a `NumberFieldInput` receiving the consumer-supplied `ref` /
 * `aria-*` attributes (the wrapper only wires bindings on the default
 * composition).
 */
export type NumberFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<NumberFieldRootProps, ControlledKeys | "children"> & {
    /** Forwarded to the inner `NumberFieldInput`. */
    inputProps?: Omit<NumberFieldInputProps, ControlledKeys | "ref" | "onBlur">;
    /** Override the inner composition. Defaults to Group + Dec + Input + Inc. */
    children?: ReactNode;
  };

export function NumberField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: NumberFieldProps<TFV, TN>): ReactElement {
  const {
    control,
    name,
    rules,
    shouldUnregister,
    disabled,
    defaultValue,
    label,
    description,
    required,
    orientation,
    classNames,
    inputProps,
    children,
    ...numberFieldProps
  } = props;
  return (
    <FieldRoot
      classNames={classNames}
      control={control}
      defaultValue={defaultValue}
      description={description}
      disabled={disabled}
      label={label}
      name={name}
      orientation={orientation}
      required={required}
      rules={rules}
      shouldUnregister={shouldUnregister}
    >
      {({ field, ariaProps }) => (
        <NumberFieldPrimitive
          {...numberFieldProps}
          disabled={field.disabled}
          name={field.name}
          onValueChange={(v) => field.onChange(v ?? undefined)}
          value={typeof field.value === "number" ? field.value : null}
        >
          {children ?? (
            <NumberFieldGroup>
              <NumberFieldDecrement />
              <NumberFieldInput
                {...inputProps}
                onBlur={field.onBlur}
                ref={field.ref}
                {...ariaProps}
              />
              <NumberFieldIncrement />
            </NumberFieldGroup>
          )}
        </NumberFieldPrimitive>
      )}
    </FieldRoot>
  );
}
