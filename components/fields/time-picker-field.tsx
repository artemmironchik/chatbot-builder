"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import {
  TimePicker,
  TimePickerContent,
  TimePickerHour,
  TimePickerInput,
  TimePickerInputGroup,
  TimePickerMinute,
  TimePickerPeriod,
  type TimePickerProps,
  TimePickerSecond,
  TimePickerSeparator,
  TimePickerTrigger,
} from "~/ui/time-picker";

export type TimePickerFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<TimePickerProps, ControlledKeys | "invalid">;

export function TimePickerField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: TimePickerFieldProps<TFV, TN>): ReactElement {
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
    showSeconds = false,
    ...timePickerProps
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
      {({ field, ariaProps, showError }) => (
        <TimePicker
          {...timePickerProps}
          disabled={field.disabled}
          invalid={showError}
          name={field.name}
          onBlur={field.onBlur}
          onValueChange={field.onChange}
          required={required}
          showSeconds={showSeconds}
          value={field.value ?? ""}
        >
          <TimePickerInputGroup ref={field.ref} {...ariaProps}>
            <TimePickerInput name={`${field.name}-hour`} segment="hour" />
            <TimePickerSeparator />
            <TimePickerInput name={`${field.name}-minute`} segment="minute" />
            {showSeconds && (
              <>
                <TimePickerSeparator />
                <TimePickerInput
                  name={`${field.name}-second`}
                  segment="second"
                />
              </>
            )}
            <TimePickerTrigger />
          </TimePickerInputGroup>
          <TimePickerContent>
            <TimePickerHour />
            <TimePickerMinute />
            {showSeconds && <TimePickerSecond />}
            <TimePickerPeriod />
          </TimePickerContent>
        </TimePicker>
      )}
    </FieldRoot>
  );
}
