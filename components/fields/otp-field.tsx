"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPInput,
  type InputOTPProps,
} from "~/ui/input-otp";

/**
 * For a custom inner layout, compose your own field with `FieldRoot`
 * from `~/components/fields/field-root` instead of overriding children.
 */
export type OtpFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<
    InputOTPProps,
    ControlledKeys | "length" | "onValueComplete" | "children"
  > & {
    length: number;
    onComplete?: InputOTPProps["onValueComplete"];
  };

export function OtpField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: OtpFieldProps<TFV, TN>): ReactElement {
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
    length,
    onComplete,
    ...otpProps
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
        <InputOTP
          {...otpProps}
          disabled={field.disabled}
          length={length}
          name={field.name}
          onBlur={field.onBlur}
          onValueChange={field.onChange}
          onValueComplete={onComplete}
          value={field.value ?? ""}
          {...ariaProps}
        >
          <InputOTPGroup>
            {Array.from({ length }).map((_, i) => (
              <InputOTPInput key={i} ref={i === 0 ? field.ref : undefined} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      )}
    </FieldRoot>
  );
}
