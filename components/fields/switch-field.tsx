"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { Switch, type SwitchProps } from "~/ui/switch";

import { FieldRoot } from "./field-root";
import type { ControlledKeys, FieldRootProps } from "./types";

export type SwitchFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<SwitchProps, ControlledKeys>;

export function SwitchField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: SwitchFieldProps<TFV, TN>): ReactElement {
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
    ...switchProps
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
        <Switch
          {...switchProps}
          checked={!!field.value}
          disabled={field.disabled}
          name={field.name}
          onBlur={field.onBlur}
          onCheckedChange={field.onChange}
          ref={field.ref}
          {...ariaProps}
        />
      )}
    </FieldRoot>
  );
}
