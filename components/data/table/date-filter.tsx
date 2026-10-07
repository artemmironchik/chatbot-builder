"use client";

import type { RowData } from "@tanstack/react-table";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useCallback, useMemo } from "react";
import type { DateRange } from "react-day-picker";

import type { SharedColumn } from "~/components/data/shared/features";
import { FilterClearAffix } from "~/components/data/table/filter-clear-affix";

import { Button } from "~/ui/button";
import { Calendar } from "~/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";
import { Separator } from "~/ui/separator";

import { DATE_FORMAT } from "~/constants/dates";

type DateSelection = Date[] | DateRange;

function isDateRange(value: DateSelection): value is DateRange {
  return value && typeof value === "object" && !Array.isArray(value);
}

function parseAsDate(timestamp: number | string | undefined): Date | undefined {
  if (!timestamp) return;
  const numericTimestamp =
    typeof timestamp === "string" ? Number(timestamp) : timestamp;
  const date = new Date(numericTimestamp);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function parseColumnFilterValue(value: unknown) {
  if (value === null || value === undefined) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.map((item) => {
      if (typeof item === "number" || typeof item === "string") {
        return item;
      }
    });
  }

  if (typeof value === "string" || typeof value === "number") {
    return [value];
  }

  return [];
}

interface DataTableDateFilterProps<TData extends RowData> {
  column: SharedColumn<TData, unknown>;
  multiple?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title?: string;
}

export function DataTableDateFilter<TData extends RowData>({
  column,
  title,
  multiple,
  open,
  onOpenChange,
}: DataTableDateFilterProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const columnFilterValue = column.getFilterValue();

  const selectedDates = useMemo<DateSelection>(() => {
    if (!columnFilterValue) {
      return multiple ? { from: undefined, to: undefined } : [];
    }

    if (multiple) {
      const timestamps = parseColumnFilterValue(columnFilterValue);
      return {
        from: parseAsDate(timestamps[0]),
        to: parseAsDate(timestamps[1]),
      };
    }

    const timestamps = parseColumnFilterValue(columnFilterValue);
    const date = parseAsDate(timestamps[0]);
    return date ? [date] : [];
  }, [columnFilterValue, multiple]);

  const onSelect = useCallback(
    (date: Date | DateRange | undefined) => {
      if (!date) {
        column.setFilterValue(undefined);
        return;
      }

      if (multiple && !("getTime" in date)) {
        const from = date.from?.getTime();
        const to = date.to?.getTime();
        column.setFilterValue(from || to ? [from, to] : undefined);
      } else if (!multiple && "getTime" in date) {
        column.setFilterValue(date.getTime());
      }
    },
    [column, multiple]
  );

  const onReset = useCallback(() => {
    column.setFilterValue(undefined);
  }, [column]);

  const hasValue = useMemo(() => {
    if (multiple) {
      if (!isDateRange(selectedDates)) return false;
      return selectedDates.from || selectedDates.to;
    }
    if (!Array.isArray(selectedDates)) return false;
    return selectedDates.length > 0;
  }, [multiple, selectedDates]);

  const formatDateRange = useCallback((range: DateRange) => {
    if (range.from && range.to) {
      return `${format(range.from, DATE_FORMAT)} - ${format(range.to, DATE_FORMAT)}`;
    }
    const d = range.from ?? range.to;
    return d ? format(d, DATE_FORMAT) : "";
  }, []);

  const label = useMemo(() => {
    if (multiple) {
      if (!isDateRange(selectedDates)) return null;

      const hasSelectedDates = selectedDates.from || selectedDates.to;
      const dateText = hasSelectedDates
        ? formatDateRange(selectedDates)
        : "Select date range";

      return (
        <span className="flex items-center gap-2">
          <span>{title}</span>
          {hasSelectedDates && (
            <>
              <Separator className="h-4" orientation="vertical" />
              <span>{dateText}</span>
            </>
          )}
        </span>
      );
    }

    if (isDateRange(selectedDates)) return null;

    const firstSelected = selectedDates[0];
    const dateText = firstSelected
      ? format(firstSelected, DATE_FORMAT)
      : "Select date";

    return (
      <span className="flex items-center gap-2">
        <span>{title}</span>
        {firstSelected && (
          <>
            <Separator className="h-4" orientation="vertical" />
            <span>{dateText}</span>
          </>
        )}
      </span>
    );
  }, [selectedDates, multiple, formatDateRange, title]);

  return (
    <Popover modal="trap-focus" onOpenChange={onOpenChange} open={open}>
      <PopoverTrigger render={<Button size="sm" variant="outline" />}>
        {hasValue ? (
          <FilterClearAffix label={`Clear ${title} filter`} onClear={onReset} />
        ) : (
          <CalendarIcon />
        )}
        {label}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto">
        {multiple ? (
          <Calendar
            captionLayout="dropdown"
            mode="range"
            onSelect={onSelect}
            selected={
              isDateRange(selectedDates)
                ? selectedDates
                : { from: undefined, to: undefined }
            }
          />
        ) : (
          <Calendar
            captionLayout="dropdown"
            mode="single"
            onSelect={onSelect}
            selected={isDateRange(selectedDates) ? undefined : selectedDates[0]}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
