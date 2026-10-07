"use client";

import type { RowData } from "@tanstack/react-table";
import { PlusCircleIcon } from "lucide-react";
import { type ChangeEvent, useCallback, useId, useMemo } from "react";

import type { SharedColumn } from "~/components/data/shared/features";
import { FilterClearAffix } from "~/components/data/table/filter-clear-affix";

import { Button } from "~/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "~/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "~/ui/popover";
import { Separator } from "~/ui/separator";
import { Slider } from "~/ui/slider";

interface Range {
  max: number;
  min: number;
}

type RangeValue = [number, number];

function isValidRange(value: unknown): value is RangeValue {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number"
  );
}

function parseValuesAsNumbers(value: unknown): RangeValue | undefined {
  if (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every(
      (v) =>
        (typeof v === "string" || typeof v === "number") && !Number.isNaN(v)
    )
  ) {
    return [Number(value[0]), Number(value[1])];
  }
}

interface DataTableSliderFilterProps<TData extends RowData> {
  column: SharedColumn<TData, unknown>;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title?: string;
}

export function DataTableSliderFilter<TData extends RowData>({
  column,
  title,
  open,
  onOpenChange,
}: DataTableSliderFilterProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const id = useId();

  const columnFilterValue = parseValuesAsNumbers(column.getFilterValue());

  const defaultRange = column.columnDef.meta?.range;
  const unit = column.columnDef.meta?.unit;

  const { min, max, step } = useMemo<Range & { step: number }>(() => {
    let minValue = 0;
    let maxValue = 100;

    if (defaultRange && isValidRange(defaultRange)) {
      [minValue, maxValue] = defaultRange;
    } else {
      const values = column.getFacetedMinMaxValues();
      if (values && Array.isArray(values) && values.length === 2) {
        const [facetMinValue, facetMaxValue] = values;
        if (
          typeof facetMinValue === "number" &&
          typeof facetMaxValue === "number"
        ) {
          minValue = facetMinValue;
          maxValue = facetMaxValue;
        }
      }
    }

    const rangeSize = maxValue - minValue;
    const step =
      rangeSize <= 20
        ? 1
        : rangeSize <= 100
          ? Math.ceil(rangeSize / 20)
          : Math.ceil(rangeSize / 50);

    return { max: maxValue, min: minValue, step };
  }, [column, defaultRange]);

  const range = useMemo(
    (): RangeValue => columnFilterValue ?? [min, max],
    [columnFilterValue, min, max]
  );

  const formatValue = useCallback(
    (value: number) =>
      value.toLocaleString(undefined, { maximumFractionDigits: 0 }),
    []
  );

  const onFromInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const numValue = Number(event.target.value);
      if (!Number.isNaN(numValue) && numValue >= min && numValue <= range[1]) {
        column.setFilterValue([numValue, range[1]]);
      }
    },
    [column, min, range]
  );

  const onToInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const numValue = Number(event.target.value);
      if (!Number.isNaN(numValue) && numValue <= max && numValue >= range[0]) {
        column.setFilterValue([range[0], numValue]);
      }
    },
    [column, max, range]
  );

  const onSliderValueChange = useCallback(
    (value: number | readonly number[]) => {
      if (Array.isArray(value) && value.length === 2) {
        column.setFilterValue(value as RangeValue);
      }
    },
    [column]
  );

  const onReset = useCallback(() => {
    column.setFilterValue(undefined);
  }, [column]);

  return (
    <Popover modal="trap-focus" onOpenChange={onOpenChange} open={open}>
      <PopoverTrigger render={<Button size="sm" variant="outline" />}>
        {columnFilterValue ? (
          <FilterClearAffix label={`Clear ${title} filter`} onClear={onReset} />
        ) : (
          <PlusCircleIcon />
        )}
        <span>{title}</span>
        {columnFilterValue ? (
          <>
            <Separator className="h-4" orientation="vertical" />
            {formatValue(columnFilterValue[0])} -{" "}
            {formatValue(columnFilterValue[1])}
            {unit ? ` ${unit}` : ""}
          </>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-56"
        contentClassName="space-y-4"
      >
        <PopoverTitle>{title}</PopoverTitle>
        <div className="flex items-center gap-3">
          <InputGroup className="flex-1">
            <InputGroupInput
              aria-label="From"
              aria-valuemax={max}
              aria-valuemin={min}
              id={`${id}-from`}
              inputMode="numeric"
              max={max}
              min={min}
              onChange={onFromInputChange}
              pattern="[0-9]*"
              placeholder={min.toString()}
              type="number"
              value={range[0]?.toString()}
            />
            {unit && (
              <InputGroupAddon align="inline-end">
                <InputGroupText>{unit}</InputGroupText>
              </InputGroupAddon>
            )}
          </InputGroup>
          <InputGroup className="flex-1">
            <InputGroupInput
              aria-label="To"
              aria-valuemax={max}
              aria-valuemin={min}
              id={`${id}-to`}
              inputMode="numeric"
              max={max}
              min={min}
              onChange={onToInputChange}
              pattern="[0-9]*"
              placeholder={max.toString()}
              type="number"
              value={range[1]?.toString()}
            />
            {unit && (
              <InputGroupAddon align="inline-end">
                <InputGroupText>{unit}</InputGroupText>
              </InputGroupAddon>
            )}
          </InputGroup>
        </div>
        <Slider
          aria-label={`${title} slider`}
          id={`${id}-slider`}
          max={max}
          min={min}
          onValueChange={onSliderValueChange}
          step={step}
          value={range}
        />
        <Button
          aria-label={`Clear ${title} filter`}
          className="w-full"
          onClick={onReset}
          size="sm"
          variant="outline"
        >
          Clear
        </Button>
      </PopoverContent>
    </Popover>
  );
}
