"use client";

import { type ReactElement, useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  type ComboboxChipsInputProps,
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
  FieldRootProps,
} from "./types";

/**
 * Uncontrolled: the field manages `inputValue` internally and renders a
 * single creatable suggestion derived from the trimmed input. Controlled:
 * caller drives suggestions via the {@link ComboboxFilterProps} trio.
 */
export type TagsFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<
    ComboboxMultiRootProps,
    | ControlledKeys
    | "items"
    | "filteredItems"
    | "inputValue"
    | "onInputValueChange"
    | "multiple"
  > &
  ComboboxFilterProps<string> & {
    placeholder?: string;
    /** Forwarded to the inner `ComboboxChipsInput`. */
    inputProps?: Omit<ComboboxChipsInputProps, ControlledKeys>;
    classNames?: FieldClassNames & {
      chips?: string;
      input?: string;
      popup?: string;
      item?: string;
    };
  };

export function TagsField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: TagsFieldProps<TFV, TN>): ReactElement {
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
    placeholder,
    inputProps,
    ...rest
  } = props;

  const [internalInput, setInternalInput] = useState("");
  const {
    filteredItems,
    inputValue: controlledInput,
    onInputValueChange: controlledOnChange,
    ...comboboxProps
  } = rest as typeof rest & ComboboxFilterProps<string>;
  const isControlled = filteredItems !== undefined;
  const inputValue = isControlled ? controlledInput : internalInput;
  const onInputValueChange = isControlled
    ? controlledOnChange
    : setInternalInput;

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
        const trimmed = inputValue.trim();
        const creatable =
          trimmed.length > 0 && !selected.includes(trimmed) ? [trimmed] : [];
        const inner = (
          <>
            <ComboboxChips className={classNames?.chips}>
              <ComboboxValue>
                {(value: string[]) =>
                  value.map((v) => <ComboboxChip key={v}>{v}</ComboboxChip>)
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
                {(item: string) => (
                  <ComboboxItem
                    className={classNames?.item}
                    indicator="none"
                    key={item}
                    value={item}
                  >
                    Add &quot;{item}&quot;
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </>
        );
        const handleValueChange = (next: string[]) => {
          field.onChange(next);
          if (!isControlled) setInternalInput("");
        };

        if (filteredItems !== undefined) {
          return (
            <Combobox
              autoHighlight
              multiple
              {...comboboxProps}
              filteredItems={filteredItems}
              inputValue={inputValue}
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
            autoHighlight
            multiple
            {...comboboxProps}
            inputValue={inputValue}
            items={creatable}
            name={field.name}
            onInputValueChange={onInputValueChange}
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
