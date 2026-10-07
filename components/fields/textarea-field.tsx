"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import { Textarea, type TextareaProps } from "~/ui/textarea";

export type TextareaFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<TextareaProps, ControlledKeys>;

export function TextareaField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: TextareaFieldProps<TFV, TN>): ReactElement {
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
    ...textareaProps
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
        <Textarea
          {...textareaProps}
          disabled={field.disabled}
          name={field.name}
          onBlur={field.onBlur}
          onChange={field.onChange}
          ref={field.ref}
          value={field.value ?? ""}
          {...ariaProps}
        />
      )}
    </FieldRoot>
  );
}
