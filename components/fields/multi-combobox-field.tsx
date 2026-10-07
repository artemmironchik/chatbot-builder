"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  type ComboboxChipsInputProps,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  type ComboboxMultiRootProps,
  ComboboxPopup,
  ComboboxValue,
} from "~/ui/combobox";

import { FieldRoot } from "./field-root";
import type {
  ComboboxFilterProps,
  ControlledKeys,
  FieldClassNames,
  FieldOption,
  FieldRootProps,
} from "./types";

export type MultiComboboxFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<
    ComboboxMultiRootProps<FieldOption<string>>,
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
    /** Forwarded to the inner `ComboboxChipsInput`. */
    inputProps?: Omit<ComboboxChipsInputProps, ControlledKeys>;
    classNames?: FieldClassNames & {
      chips?: string;
      input?: string;
      popup?: string;
      item?: string;
    };
  };

export function MultiComboboxField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: MultiComboboxFieldProps<TFV, TN>): ReactElement {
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

  const optionByValue = new Map(options.map((opt) => [opt.value, opt]));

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
        const selected: string[] = field.value ?? [];
        const inner = (
          <>
            <ComboboxChips className={classNames?.chips}>
              <ComboboxValue>
                {(value: string[]) =>
                  value.map((v) => (
                    <ComboboxChip key={v}>
                      {optionByValue.get(v)?.label ?? v}
                    </ComboboxChip>
                  ))
                }
              </ComboboxValue>
              <ComboboxChipsInput
                placeholder={selected.length === 0 ? placeholder : undefined}
                {...inputProps}
                className={classNames?.input}
                disabled={field.disabled}
                onBlur={field.onBlur}
                ref={field.ref}
                {...ariaProps}
              />
            </ComboboxChips>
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
        const handleValueChange = (v: string[]) => field.onChange(v);

        if (filteredItems !== undefined) {
          return (
            <Combobox
              multiple
              {...comboboxProps}
              filteredItems={filteredItems}
              inputValue={inputValue}
              items={options}
              name={field.name}
              onInputValueChange={onInputValueChange}
              onValueChange={handleValueChange}
              value={selected}
            >
              {inner}
            </Combobox>
          );
        }
        return (
          <Combobox
            multiple
            {...comboboxProps}
            items={options}
            name={field.name}
            onValueChange={handleValueChange}
            value={selected}
          >
            {inner}
          </Combobox>
        );
      }}
    </FieldRoot>
  );
}
