"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import { Rating, RatingItem, type RatingProps } from "~/ui/rating";

export type RatingFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<RatingProps, ControlledKeys | "orientation">;

export function RatingField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: RatingFieldProps<TFV, TN>): ReactElement {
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
    max = 5,
    ...ratingProps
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
        <Rating
          {...ratingProps}
          disabled={field.disabled}
          max={max}
          name={field.name}
          onBlur={field.onBlur}
          onValueChange={field.onChange}
          ref={field.ref}
          value={field.value ?? 0}
          {...ariaProps}
        >
          {Array.from({ length: max }, (_, i) => (
            <RatingItem key={i} />
          ))}
        </Rating>
      )}
    </FieldRoot>
  );
}
