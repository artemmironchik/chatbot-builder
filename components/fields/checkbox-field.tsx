"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { Checkbox, type CheckboxProps } from "~/ui/checkbox";

import { FieldRoot } from "./field-root";
import type { ControlledKeys, FieldRootProps } from "./types";

export type CheckboxFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<CheckboxProps, ControlledKeys>;

export function CheckboxField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: CheckboxFieldProps<TFV, TN>): ReactElement {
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
    ...checkboxProps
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
        <Checkbox
          {...checkboxProps}
          checked={field.value ?? false}
          disabled={field.disabled}
          name={field.name}
          onBlur={field.onBlur}
          onCheckedChange={(checked) => field.onChange(checked)}
          ref={field.ref}
          {...ariaProps}
        />
      )}
    </FieldRoot>
  );
}
