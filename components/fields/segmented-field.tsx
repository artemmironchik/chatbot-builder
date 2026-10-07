"use client";

import type { HTMLInputTypeAttribute, ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  SegmentedInput,
  SegmentedInputItem,
  type SegmentedInputProps,
} from "~/ui/segmented-input";

import { FieldRoot } from "./field-root";
import type { ControlledKeys, FieldClassNames, FieldRootProps } from "./types";

export type SegmentedPart = {
  ariaLabel: string;
  placeholder?: string;
  maxLength?: number;
  inputMode?:
    | "text"
    | "numeric"
    | "decimal"
    | "tel"
    | "search"
    | "email"
    | "url";
  pattern?: string;
  type?: HTMLInputTypeAttribute;
  className?: string;
};

export type SegmentedFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<SegmentedInputProps, ControlledKeys> & {
    parts: SegmentedPart[];
    classNames?: FieldClassNames & {
      item?: string;
    };
  };

// Diceui-style segmented input: a row of connected text inputs that read as a
// single visual unit. Field value is `string[]` with one entry per part.
// Use cases: IP address, version, RGB, structured codes.
export function SegmentedField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: SegmentedFieldProps<TFV, TN>): ReactElement {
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
    parts,
    ...segmentedProps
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
      {({ field, ariaProps, showError }) => {
        const raw: unknown = field.value;
        const values: string[] = parts.map((_, i) => {
          if (Array.isArray(raw) && typeof raw[i] === "string") {
            return raw[i];
          }
          return "";
        });

        const writeAt = (index: number, next: string) => {
          const updated = [...values];
          updated[index] = next;
          field.onChange(updated);
        };

        return (
          <SegmentedInput
            {...segmentedProps}
            disabled={field.disabled}
            invalid={showError}
            required={required}
          >
            {parts.map((part, index) => (
              <SegmentedInputItem
                aria-label={part.ariaLabel}
                className={part.className ?? classNames?.item}
                inputMode={part.inputMode}
                key={`${part.ariaLabel}-${index}`}
                maxLength={part.maxLength}
                name={`${field.name}-${index}`}
                onBlur={field.onBlur}
                onChange={(e) => writeAt(index, e.target.value)}
                pattern={part.pattern}
                placeholder={part.placeholder}
                type={part.type ?? "text"}
                value={values[index] ?? ""}
                {...(index === 0 ? ariaProps : {})}
              />
            ))}
          </SegmentedInput>
        );
      }}
    </FieldRoot>
  );
}
