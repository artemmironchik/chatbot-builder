"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  ToggleGroup,
  ToggleGroupItem,
  type ToggleGroupProps,
} from "~/ui/toggle-group";

import { FieldRoot } from "./field-root";
import type {
  ControlledKeys,
  FieldClassNames,
  FieldOption,
  FieldRootProps,
} from "./types";

export type ToggleGroupFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<ToggleGroupProps, ControlledKeys | "multiple" | "orientation"> & {
    options: FieldOption<string>[];
    mode?: "single" | "multiple";
    classNames?: FieldClassNames & {
      item?: string;
    };
  };

// NOTE: group fields use aria-invalid + aria-describedby on root; label click
// does not focus first item (W3C-compliant — groups are labeled by
// aria-labelledby of the surrounding container, not htmlFor).
export function ToggleGroupField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: ToggleGroupFieldProps<TFV, TN>): ReactElement {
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
    mode = "single",
    ...toggleGroupProps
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
        const raw: unknown = field.value;
        const value: string[] =
          mode === "multiple"
            ? Array.isArray(raw)
              ? raw.filter((v): v is string => typeof v === "string")
              : []
            : typeof raw === "string" && raw.length > 0
              ? [raw]
              : [];

        return (
          <ToggleGroup
            multiple={mode === "multiple"}
            {...toggleGroupProps}
            disabled={field.disabled}
            onBlur={field.onBlur}
            onValueChange={(next) => {
              if (mode === "multiple") {
                field.onChange(next);
              } else {
                const last = next.at(-1);
                field.onChange(last ?? "");
              }
            }}
            ref={field.ref}
            value={value}
            {...ariaProps}
          >
            {options.map((opt) => (
              <ToggleGroupItem
                className={classNames?.item}
                disabled={opt.disabled}
                key={opt.value}
                value={opt.value}
              >
                {opt.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        );
      }}
    </FieldRoot>
  );
}
