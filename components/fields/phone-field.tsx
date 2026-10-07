"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import {
  PhoneInput,
  PhoneInputCountrySelect,
  PhoneInputField,
  type PhoneInputProps,
} from "~/ui/phone-input";

/**
 * For a custom inner layout, compose your own field with `FieldRoot`
 * from `~/components/fields/field-root` instead of overriding children.
 */
export type PhoneFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<PhoneInputProps, ControlledKeys | "children">;

export function PhoneField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: PhoneFieldProps<TFV, TN>): ReactElement {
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
    ...phoneInputProps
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
        <PhoneInput
          {...phoneInputProps}
          disabled={field.disabled}
          name={field.name}
          onBlur={field.onBlur}
          onValueChange={field.onChange}
          value={field.value ?? ""}
          {...ariaProps}
        >
          <PhoneInputCountrySelect />
          <PhoneInputField name={field.name} ref={field.ref} />
        </PhoneInput>
      )}
    </FieldRoot>
  );
}
