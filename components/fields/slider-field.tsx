"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import { Slider, type SliderProps } from "~/ui/slider";

export type SliderFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<SliderProps, ControlledKeys | "orientation">;

export function SliderField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: SliderFieldProps<TFV, TN>): ReactElement {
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
      name={name}
      orientation={orientation}
      required={required}
      rules={rules}
      shouldUnregister={shouldUnregister}
    >
      {({ field, ariaProps }) => {
        const current =
          typeof field.value === "number"
            ? field.value
            : (sliderProps.min ?? 0);
        return (
          // NOTE: ref may not reach a focusable thumb — verify primitive
          // forwards. Base UI Slider root accepts ref but it lands on the
          // wrapper, not the focusable thumb.
          <Slider
            {...sliderProps}
            disabled={field.disabled}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(next) => {
              const v = Array.isArray(next) ? next[0] : next;
              field.onChange(v);
            }}
            ref={field.ref}
            value={[current]}
            {...ariaProps}
          />
        );
      }}
    </FieldRoot>
  );
}
