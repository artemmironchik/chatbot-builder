"use client";

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { ComponentProps, ReactElement } from "react";
import type { DateRange } from "react-day-picker";

import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";

import { cn } from "~/lib/cn";

import { DATE_FORMAT, DATE_RANGE_FORMAT } from "~/constants/dates";

export const DatePicker = Popover;

function formatDate(
  date: Date | DateRange,
  dateFormat: string,
  rangeFormat: string
): string | null {
  if (date instanceof Date) return format(date, dateFormat);
  if (!date.from) return null;
  if (!date.to) return format(date.from, rangeFormat);
  return `${format(date.from, rangeFormat)} - ${format(date.to, rangeFormat)}`;
}

export function DatePickerTrigger({
  date,
  dateFormat = DATE_FORMAT,
  rangeDateFormat = DATE_RANGE_FORMAT,
  placeholder = "Pick a date",
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof PopoverTrigger>, "render"> & {
  date?: Date | DateRange;
  dateFormat?: string;
  rangeDateFormat?: string;
  placeholder?: string;
}): ReactElement {
  const formatted = date ? formatDate(date, dateFormat, rangeDateFormat) : null;
  return (
    <PopoverTrigger
      className={cn(
        inputShellBase,
        inputShellState,
        // Layout & Size
        "h-field-md sm:h-field-sm",
        "flex cursor-pointer items-center justify-start gap-2 px-inset-3 text-left font-normal",
        // Disabled
        "disabled:cursor-not-allowed",
        // Icons
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-placeholder",
        "[&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <CalendarIcon aria-hidden="true" />
      {children ?? formatted ?? (
        <span className="text-placeholder">{placeholder}</span>
      )}
    </PopoverTrigger>
  );
}

export function DatePickerContent({
  className,
  ...props
}: ComponentProps<typeof PopoverContent>): ReactElement {
  return (
    <PopoverContent
      align="start"
      className={cn("w-auto p-0", className)}
      {...props}
    />
  );
}
