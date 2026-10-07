"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import { Slider, type SliderProps } from "~/ui/slider";

/** Value shape: `[number, number]` tuple (min thumb, max thumb). */
export type RangeSliderFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<SliderProps, ControlledKeys | "orientation">;

export function RangeSliderField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: RangeSliderFieldProps<TFV, TN>): ReactElement {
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
    ...sliderProps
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
      {({ field, ariaProps }) => {
        const fallback: [number, number] = [
          sliderProps.min ?? 0,
          sliderProps.max ?? 100,
        ];
        const current: [number, number] =
          Array.isArray(field.value) &&
          field.value.length === 2 &&
          typeof field.value[0] === "number" &&
          typeof field.value[1] === "number"
            ? [field.value[0], field.value[1]]
            : fallback;
        return (
          // NOTE: see slider-field.tsx for ref-forwarding limitation.
          <Slider
            {...sliderProps}
            disabled={field.disabled}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(next) => {
              const arr = Array.isArray(next) ? next : [next];
              const tuple: [number, number] = [
                arr[0] ?? fallback[0],
                arr[1] ?? fallback[1],
              ];
              field.onChange(tuple);
            }}
            ref={field.ref}
            value={current}
            {...ariaProps}
          />
        );
      }}
    </FieldRoot>
  );
}
