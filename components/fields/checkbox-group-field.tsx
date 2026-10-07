"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { Checkbox } from "~/ui/checkbox";
import { CheckboxGroup, type CheckboxGroupProps } from "~/ui/checkbox-group";
import { Label } from "~/ui/label";

import { FieldRoot } from "./field-root";
import type {
  ControlledKeys,
  FieldClassNames,
  FieldOption,
  FieldRootProps,
} from "./types";

export type CheckboxGroupFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<CheckboxGroupProps, ControlledKeys> & {
    options: FieldOption<string>[];
    classNames?: FieldClassNames & {
      item?: string;
      itemLabel?: string;
    };
  };

// NOTE: group fields use aria-invalid + aria-describedby on root; label click
// does not focus first item (W3C-compliant — groups are labeled by
// aria-labelledby of the surrounding container, not htmlFor).
export function CheckboxGroupField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: CheckboxGroupFieldProps<TFV, TN>): ReactElement {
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
    ...checkboxGroupProps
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
        <CheckboxGroup
          {...checkboxGroupProps}
          disabled={field.disabled}
          onBlur={field.onBlur}
          onValueChange={(v) => field.onChange(v)}
          ref={field.ref}
          value={field.value ?? []}
          {...ariaProps}
        >
          {options.map((opt) => (
            <Label
              className={classNames?.itemLabel ?? "flex items-center gap-2"}
              key={opt.value}
            >
              <Checkbox
                className={classNames?.item}
                disabled={opt.disabled}
                name={opt.value}
              />
              {opt.label}
            </Label>
          ))}
        </CheckboxGroup>
      )}
    </FieldRoot>
  );
}
