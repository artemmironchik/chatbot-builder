"use client";

import type { RowData } from "@tanstack/react-table";
import type { ComponentProps } from "react";
import { useCallback, useMemo } from "react";

import type { SharedColumn } from "~/components/data/shared/features";
import type { ExtendedColumnFilter } from "~/components/data/shared/types";

import { Input } from "~/ui/input";

import { cn } from "~/lib/cn";

interface DataTableRangeFilterProps<TData extends RowData>
  extends ComponentProps<"div"> {
  column: SharedColumn<TData>;
  filter: ExtendedColumnFilter<TData>;
  inputId: string;
  onFilterUpdate: (
    filterId: string,
    updates: Partial<Omit<ExtendedColumnFilter<TData>, "filterId">>
  ) => void;
}

export function DataTableRangeFilter<TData extends RowData>({
  filter,
  column,
  inputId,
  onFilterUpdate,
  className,
  ...props
}: DataTableRangeFilterProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const meta = column.columnDef.meta;

  const [min, max] = useMemo<[number, number]>(() => {
    const range = column.columnDef.meta?.range;
    if (range) return range;
    const values = column.getFacetedMinMaxValues();
    if (!values) return [0, 100];
    return [values[0] ?? 0, values[1] ?? 100];
  }, [column]);

  const formatValue = useCallback(
    (raw: string | number | undefined): string => {
      if (raw === undefined || raw === "") return "";
      const numValue = Number(raw);
      return Number.isNaN(numValue)
        ? ""
        : numValue.toLocaleString(undefined, { maximumFractionDigits: 0 });
    },
    []
  );

  const value = useMemo(() => {
    if (Array.isArray(filter.value)) {
      return filter.value.map((v) => formatValue(v));
    }
    return [formatValue(filter.value), ""];
  }, [filter.value, formatValue]);

  const onRangeValueChange = useCallback(
    (next: string, isMin?: boolean) => {
      const numValue = Number(next);
      const currentValues = Array.isArray(filter.value)
        ? filter.value
        : ["", ""];
      const otherValue = isMin
        ? (currentValues[1] ?? "")
        : (currentValues[0] ?? "");

      const withinBounds =
        next === "" ||
        (!Number.isNaN(numValue) &&
          (isMin
            ? numValue >= min && numValue <= (Number(otherValue) || max)
            : numValue <= max && numValue >= (Number(otherValue) || min)));

      if (withinBounds) {
        onFilterUpdate(filter.filterId, {
          value: isMin ? [next, otherValue] : [otherValue, next],
        });
      }
    },
    [filter.filterId, filter.value, min, max, onFilterUpdate]
  );

  return (
    <div
      className={cn("flex w-full items-center gap-2", className)}
      data-slot="range"
      {...props}
    >
      <Input
        aria-label={`${meta?.label ?? column.id} minimum value`}
        aria-valuemax={max}
        aria-valuemin={min}
        className="w-full"
        data-slot="range-min"
        defaultValue={value[0]}
        id={`${inputId}-min`}
        inputMode="numeric"
        max={max}
        min={min}
        nativeInput
        onChange={(event) => onRangeValueChange(event.target.value, true)}
        placeholder={min.toString()}
        size="sm"
        type="number"
      />
      <span className="sr-only shrink-0 text-muted-foreground">to</span>
      <Input
        aria-label={`${meta?.label ?? column.id} maximum value`}
        aria-valuemax={max}
        aria-valuemin={min}
        className="w-full"
        data-slot="range-max"
        defaultValue={value[1]}
        id={`${inputId}-max`}
        inputMode="numeric"
        max={max}
        min={min}
        nativeInput
        onChange={(event) => onRangeValueChange(event.target.value)}
        placeholder={max.toString()}
        size="sm"
        type="number"
      />
    </div>
  );
}
