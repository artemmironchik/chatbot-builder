"use client";

import type { Popover as _PopoverPrimitive } from "@base-ui/react/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { ComponentProps, ReactElement } from "react";
import type { DateRange } from "react-day-picker";
import type { FieldPath, FieldValues } from "react-hook-form";

import { Calendar, type CalendarProps } from "~/ui/calendar";
import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";

import { cn } from "~/lib/cn";

import { DATE_RANGE_FORMAT } from "~/constants/dates";

import { FieldRoot } from "./field-root";
import type { ControlledKeys, FieldRootProps } from "./types";

const dateTriggerClass = cn(
  inputShellBase,
  inputShellState,
  "h-field-md sm:h-field-sm",
  "flex items-center justify-start gap-2 px-inset-3 text-left font-normal",
  "disabled:cursor-not-allowed",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-placeholder",
  "[&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4"
);

type PopoverRootProps = _PopoverPrimitive.Root.Props<unknown>;

function toDateRange(value: unknown): DateRange | undefined {
  if (!value || typeof value !== "object") return;
  const candidate = value as { from?: unknown; to?: unknown };
  const from = candidate.from instanceof Date ? candidate.from : undefined;
  const to = candidate.to instanceof Date ? candidate.to : undefined;
  if (!(from || to)) return;
  return { from, to };
}

/** Value shape: `DateRange { from?: Date; to?: Date }` from react-day-picker. */
export type DateRangeFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<PopoverRootProps, ControlledKeys | "children"> & {
    placeholder?: string;
    /** Forwarded to the inner `Calendar`. */
    calendarProps?: Omit<
      CalendarProps,
      ControlledKeys | "mode" | "selected" | "onSelect"
    >;
    /** Forwarded to the trigger `<button>`. */
    triggerProps?: Omit<ComponentProps<"button">, ControlledKeys | "children">;
  };

export function DateRangeField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: DateRangeFieldProps<TFV, TN>): ReactElement {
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
    calendarProps,
    triggerProps,
    ...popoverProps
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
        const value = toDateRange(field.value);
        return (
          <Popover {...popoverProps}>
            <PopoverTrigger
              {...triggerProps}
              className={cn(dateTriggerClass, triggerProps?.className)}
              data-slot="date-range-trigger"
              disabled={field.disabled}
              onBlur={field.onBlur}
              ref={field.ref}
              {...ariaProps}
            >
              <CalendarIcon aria-hidden="true" />
              {value?.from ? (
                value.to ? (
                  <>
                    {format(value.from, DATE_RANGE_FORMAT)}
                    {" — "}
                    {format(value.to, DATE_RANGE_FORMAT)}
                  </>
                ) : (
                  format(value.from, DATE_RANGE_FORMAT)
                )
              ) : (
                <span className="text-placeholder">
                  {placeholder ?? "Pick a date range"}
                </span>
              )}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar
                {...calendarProps}
                mode="range"
                onSelect={(range) => field.onChange(range ?? undefined)}
                selected={value}
              />
            </PopoverContent>
          </Popover>
        );
      }}
    </FieldRoot>
  );
}
