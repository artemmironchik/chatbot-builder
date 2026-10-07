"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { Toggle, type ToggleProps } from "~/ui/toggle";

import { FieldRoot } from "./field-root";
import type { ControlledKeys, FieldRootProps } from "./types";

export type ToggleFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<ToggleProps, ControlledKeys | "pressed" | "defaultPressed">;

export function ToggleField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: ToggleFieldProps<TFV, TN>): ReactElement {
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
    orientation = "horizontal",
    classNames,
    ...toggleProps
  } = props;
  return (
    <FieldRoot
      classNames={classNames}
      control={control}
      defaultValue={defaultValue}
      description={description}
      disabled={disabled}
      label={label}
      labelStrategy="labelledby"
      name={name}
      orientation={orientation}
      required={required}
      rules={rules}
      shouldUnregister={shouldUnregister}
    >
      {({ field, ariaProps }) => (
        <Toggle
          variant="outline"
          {...toggleProps}
          disabled={field.disabled}
          onBlur={field.onBlur}
          onPressedChange={field.onChange}
          pressed={!!field.value}
          ref={field.ref}
          {...ariaProps}
        />
      )}
    </FieldRoot>
  );
}
