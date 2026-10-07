"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  type ComboboxInputProps,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  type ComboboxSingleRootProps,
} from "~/ui/combobox";

import { FieldRoot } from "./field-root";
import type {
  ComboboxFilterProps,
  ControlledKeys,
  FieldClassNames,
  FieldOption,
  FieldRootProps,
} from "./types";

export type ComboboxFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<
    ComboboxSingleRootProps<FieldOption<string>>,
    | ControlledKeys
    | "items"
    | "filteredItems"
    | "inputValue"
    | "onInputValueChange"
    | "multiple"
  > &
  ComboboxFilterProps<FieldOption<string>> & {
    options: FieldOption<string>[];
    placeholder?: string;
    emptyText?: string;
    /** Forwarded to the inner `ComboboxInput`. */
    inputProps?: Omit<ComboboxInputProps, ControlledKeys>;
    classNames?: FieldClassNames & {
      input?: string;
      popup?: string;
      item?: string;
    };
  };

export function ComboboxField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: ComboboxFieldProps<TFV, TN>): ReactElement {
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
    emptyText = "No results found.",
    inputProps,
    ...rest
  } = props;

  const { filteredItems, inputValue, onInputValueChange, ...comboboxProps } =
    rest as typeof rest & ComboboxFilterProps<FieldOption<string>>;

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
        const inner = (
          <>
            <ComboboxInput
              placeholder={placeholder}
              {...inputProps}
              className={classNames?.input}
              disabled={field.disabled}
              onBlur={field.onBlur}
              ref={field.ref}
              {...ariaProps}
            />
            <ComboboxPopup className={classNames?.popup}>
              <ComboboxList>
                {(opt: FieldOption<string>) => (
                  <ComboboxItem
                    className={classNames?.item}
                    disabled={opt.disabled}
                    key={opt.value}
                    value={opt.value}
                  >
                    {opt.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
              <ComboboxEmpty>{emptyText}</ComboboxEmpty>
            </ComboboxPopup>
          </>
        );
        const handleValueChange = (v: string | null) => field.onChange(v ?? "");
        const value = field.value ?? "";

        if (filteredItems !== undefined) {
          return (
            <Combobox
              {...comboboxProps}
              filteredItems={filteredItems}
              inputValue={inputValue}
              items={options}
              name={field.name}
              onInputValueChange={onInputValueChange}
              onValueChange={handleValueChange}
              value={value}
            >
              {inner}
            </Combobox>
          );
        }
        return (
          <Combobox
            {...comboboxProps}
            items={options}
            name={field.name}
            onValueChange={handleValueChange}
            value={value}
          >
            {inner}
          </Combobox>
        );
      }}
    </FieldRoot>
  );
}
