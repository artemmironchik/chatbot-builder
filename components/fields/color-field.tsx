"use client";

import { ChevronsUpDownIcon } from "lucide-react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerHueSlider,
  ColorPickerInput,
  type ColorPickerProps,
  ColorPickerSwatch,
  ColorPickerTrigger,
} from "~/ui/color-picker";
import { inputShellBase, inputShellState } from "~/ui/config/input-shell";

import { cn } from "~/lib/cn";

import { FieldRoot } from "./field-root";
import type { ControlledKeys, FieldRootProps } from "./types";

const colorTriggerClass = cn(
  inputShellBase,
  inputShellState,
  "h-field-md sm:h-field-sm",
  "flex items-center gap-2 px-inset-2 pr-inset-3 text-left font-normal",
  "disabled:cursor-not-allowed",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-placeholder",
  "[&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4"
);

export type ColorFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<ColorPickerProps, ControlledKeys | "children"> & {
    placeholder?: string;
    /** Override the inner composition. Defaults to Trigger + Content. */
    children?: ReactNode;
    /** Forwarded to the trigger `<button>`. */
    triggerProps?: Omit<ComponentProps<"button">, ControlledKeys | "children">;
  };

/** Renders a default Trigger + Content composition. */
/** Pass `children` to override. */
export function ColorField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: ColorFieldProps<TFV, TN>): ReactElement {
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
    children,
    placeholder,
    triggerProps,
    ...colorPickerProps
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
        <ColorPicker
          {...colorPickerProps}
          disabled={field.disabled}
          name={field.name}
          onValueChange={field.onChange}
          value={field.value || undefined}
        >
          {children ?? (
            <>
              <ColorPickerTrigger
                render={
                  <button
                    {...triggerProps}
                    className={cn(colorTriggerClass, triggerProps?.className)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    type="button"
                    {...ariaProps}
                  />
                }
              >
                <ColorPickerSwatch className="size-5" />
                <span
                  className={cn(
                    "flex-1 truncate",
                    field.value ? "text-foreground" : "text-placeholder"
                  )}
                >
                  {field.value || (placeholder ?? "Pick a color")}
                </span>
                <ChevronsUpDownIcon aria-hidden="true" />
              </ColorPickerTrigger>
              <ColorPickerContent>
                <ColorPickerArea />
                <ColorPickerHueSlider />
                <ColorPickerInput />
              </ColorPickerContent>
            </>
          )}
        </ColorPicker>
      )}
    </FieldRoot>
  );
}
