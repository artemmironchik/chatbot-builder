"use client";

import type { CellData, RowData } from "@tanstack/react-table";
import { PlusCircleIcon } from "lucide-react";
import { useCallback } from "react";

import type { SharedColumn } from "~/components/data/shared/features";
import { FilterClearAffix } from "~/components/data/table/filter-clear-affix";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
import { Separator } from "~/ui/separator";

import type { Option } from "~/types";

interface DataTableFacetedFilterProps<
  TData extends RowData,
  TValue extends CellData,
> {
  column?: SharedColumn<TData, TValue>;
  multiple?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  options: Option[];
  title?: string;
}

export function DataTableFacetedFilter<
  TData extends RowData,
  TValue extends CellData,
>({
  column,
  title,
  options,
  multiple,
  open,
  onOpenChange,
}: DataTableFacetedFilterProps<TData, TValue>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const columnFilterValue = column?.getFilterValue();
  const selectedValues = new Set<string>(
    Array.isArray(columnFilterValue) ? (columnFilterValue as string[]) : []
  );

  const onToggle = useCallback(
    (value: string) => {
      if (!column) return;
      if (multiple) {
        const next = new Set(selectedValues);
        if (next.has(value)) next.delete(value);
        else next.add(value);
        const arr = Array.from(next);
        column.setFilterValue(arr.length ? arr : undefined);
      } else {
        column.setFilterValue(selectedValues.has(value) ? undefined : [value]);
        onOpenChange?.(false);
      }
    },
    [column, multiple, selectedValues, onOpenChange]
  );

  const onReset = useCallback(() => {
    column?.setFilterValue(undefined);
  }, [column]);

  return (
    <DropdownMenu modal={false} onOpenChange={onOpenChange} open={open}>
      <DropdownMenuTrigger render={<Button size="sm" variant="outline" />}>
        {selectedValues.size > 0 ? (
          <FilterClearAffix label={`Clear ${title} filter`} onClear={onReset} />
        ) : (
          <PlusCircleIcon />
        )}
        {title}
        {selectedValues.size > 0 && (
          <>
            <Separator className="h-4" orientation="vertical" />
            <Badge className="lg:hidden" variant="secondary">
              {selectedValues.size}
            </Badge>
            <div className="hidden items-center gap-1 lg:flex">
              {selectedValues.size > 2 ? (
                <Badge variant="secondary">
                  {selectedValues.size} selected
                </Badge>
              ) : (
                options
                  .filter((option) => selectedValues.has(option.value))
                  .map((option) => (
                    <Badge key={option.value} variant="secondary">
                      {option.label}
                    </Badge>
                  ))
              )}
            </div>
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48" indicator="end">
        {options.map((option) => {
          const isSelected = selectedValues.has(option.value);
          return (
            <DropdownMenuCheckboxItem
              checked={isSelected}
              closeOnClick={!multiple}
              key={option.value}
              onCheckedChange={() => onToggle(option.value)}
            >
              {option.icon && <option.icon />}
              <span className="truncate">{option.label}</span>
              {option.count !== undefined && (
                <Badge className="ml-auto" size="count" variant="count-muted">
                  {option.count}
                </Badge>
              )}
            </DropdownMenuCheckboxItem>
          );
        })}
        {selectedValues.size > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="justify-center text-center"
              onClick={onReset}
              variant="muted"
            >
              Clear filter
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
