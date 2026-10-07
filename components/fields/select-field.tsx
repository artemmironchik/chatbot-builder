"use client";

import type { ReactElement, ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  Select,
  SelectItem,
  SelectPopup,
  type SelectRootProps,
  SelectTrigger,
  type SelectTriggerProps,
  SelectValue,
} from "~/ui/select";

import { FieldRoot } from "./field-root";
import type {
  ControlledKeys,
  FieldClassNames,
  FieldOption,
  FieldRootProps,
  FieldValueType,
} from "./types";

export type SelectFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
  TValue extends string | number = string,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<SelectRootProps, ControlledKeys | "items" | "multiple"> & {
    options: FieldOption<TValue>[];
    placeholder?: ReactNode;
    valueType?: FieldValueType;
    /** Forwarded to the inner `SelectTrigger`. */
    triggerProps?: Omit<SelectTriggerProps, ControlledKeys | "id">;
    classNames?: FieldClassNames & {
      trigger?: string;
      popup?: string;
      item?: string;
    };
  };

export function SelectField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
  TValue extends string | number = string,
>(props: SelectFieldProps<TFV, TN, TValue>): ReactElement {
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
    placeholder,
    valueType = "string",
    triggerProps,
    ...selectProps
  } = props;

  const items = options.map((opt) => ({
    label: opt.label,
    value: String(opt.value),
  }));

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
        <Select
          {...selectProps}
          items={items}
          name={field.name}
          onValueChange={(v) =>
            field.onChange(valueType === "number" ? Number(v) : v)
          }
          value={
            field.value === undefined || field.value === null
              ? ""
              : String(field.value)
          }
        >
          <SelectTrigger
            {...triggerProps}
            className={classNames?.trigger}
            disabled={field.disabled}
            onBlur={field.onBlur}
            ref={field.ref}
            {...ariaProps}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectPopup className={classNames?.popup}>
            {options.map((opt) => (
              <SelectItem
                className={classNames?.item}
                disabled={opt.disabled}
                key={String(opt.value)}
                value={String(opt.value)}
              >
                {opt.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      )}
    </FieldRoot>
  );
}
