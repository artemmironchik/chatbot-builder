"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { Label } from "~/ui/label";
import { Radio, RadioGroup, type RadioGroupProps } from "~/ui/radio-group";

import { FieldRoot } from "./field-root";
import type {
  ControlledKeys,
  FieldClassNames,
  FieldOption,
  FieldRootProps,
  FieldValueType,
} from "./types";

export type RadioGroupFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
  TValue extends string | number = string,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<RadioGroupProps, ControlledKeys | "orientation"> & {
    options: FieldOption<TValue>[];
    valueType?: FieldValueType;
    classNames?: FieldClassNames & {
      item?: string;
      itemLabel?: string;
    };
  };

// NOTE: group fields use aria-invalid + aria-describedby on root; label click
// does not focus first item (W3C-compliant — groups are labeled by
// aria-labelledby of the surrounding container, not htmlFor).
export function RadioGroupField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
  TValue extends string | number = string,
>(props: RadioGroupFieldProps<TFV, TN, TValue>): ReactElement {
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
    options,
    valueType = "string",
    ...radioGroupProps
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
        <RadioGroup
          {...radioGroupProps}
          disabled={field.disabled}
          name={field.name}
          onBlur={field.onBlur}
          onValueChange={(v) =>
            field.onChange(valueType === "number" ? Number(v) : v)
          }
          ref={field.ref}
          value={
            field.value === undefined || field.value === null
              ? ""
              : String(field.value)
          }
          {...ariaProps}
        >
          {options.map((opt) => (
            <Label
              className={classNames?.itemLabel ?? "flex items-center gap-2"}
              key={String(opt.value)}
            >
              <Radio
                className={classNames?.item}
                disabled={opt.disabled}
                value={String(opt.value)}
              />
              {opt.label}
            </Label>
          ))}
        </RadioGroup>
      )}
    </FieldRoot>
  );
}
