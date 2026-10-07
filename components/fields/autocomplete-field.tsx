"use client";

import type { Autocomplete as _AutocompletePrimitive } from "@base-ui/react/autocomplete";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  type AutocompleteInputProps,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
} from "~/ui/autocomplete";

import { FieldRoot } from "./field-root";
import type {
  ControlledKeys,
  FieldClassNames,
  FieldOption,
  FieldRootProps,
} from "./types";

type AutocompleteRootProps = _AutocompletePrimitive.Root.Props<string>;

export type AutocompleteFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<AutocompleteRootProps, ControlledKeys | "items"> & {
    options: FieldOption<string>[];
    placeholder?: string;
    emptyText?: string;
    /** Forwarded to the inner `AutocompleteInput`. */
    inputProps?: Omit<AutocompleteInputProps, ControlledKeys>;
    classNames?: FieldClassNames & {
      input?: string;
      popup?: string;
      item?: string;
    };
  };

export function AutocompleteField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: AutocompleteFieldProps<TFV, TN>): ReactElement {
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
    autoHighlight = true,
    ...autocompleteProps
  } = props;

  const optionMap = new Map(options.map((o) => [o.value, o]));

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
        <Autocomplete
          {...autocompleteProps}
          autoHighlight={autoHighlight}
          items={options.map((o) => o.value)}
          itemToStringValue={(v) => {
            const label = optionMap.get(v)?.label;
            return typeof label === "string" ? label : v;
          }}
          name={field.name}
          onValueChange={(v) => field.onChange(v)}
          value={field.value ?? ""}
        >
          <AutocompleteInput
            placeholder={placeholder}
            {...inputProps}
            className={classNames?.input}
            disabled={field.disabled}
            onBlur={field.onBlur}
            ref={field.ref}
            {...ariaProps}
          />
          <AutocompletePopup className={classNames?.popup}>
            <AutocompleteEmpty>{emptyText}</AutocompleteEmpty>
            <AutocompleteList>
              {(value: string) => {
                const opt = optionMap.get(value);
                if (!opt) return null;
                return (
                  <AutocompleteItem
                    className={classNames?.item}
                    disabled={opt.disabled}
                    key={opt.value}
                    value={opt.value}
                  >
                    {opt.label}
                  </AutocompleteItem>
                );
              }}
            </AutocompleteList>
          </AutocompletePopup>
        </Autocomplete>
      )}
    </FieldRoot>
  );
}
