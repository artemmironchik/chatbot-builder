"use client";

import type { Column, ReactTable, RowData } from "@tanstack/react-table";
import { XIcon } from "lucide-react";
import { type ComponentProps, useCallback, useMemo, useState } from "react";

import type { DataTableFeatures } from "~/components/data/shared/features";
import { DataTableDateFilter } from "~/components/data/table/date-filter";
import { DataTableFacetedFilter } from "~/components/data/table/faceted-filter";
import { DataTableSliderFilter } from "~/components/data/table/slider-filter";
import { DataTableViewOptions } from "~/components/data/table/view-options";

import { Button } from "~/ui/button";
import { Input } from "~/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "~/ui/input-group";
import { Toolbar } from "~/ui/toolbar";

import { cn } from "~/lib/cn";

interface DataTableToolbarProps<TData extends RowData>
  extends ComponentProps<"div"> {
  table: ReactTable<DataTableFeatures, TData>;
}

export function DataTableToolbar<TData extends RowData>({
  table,
  children,
  className,
  ...props
}: DataTableToolbarProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const isFiltered = table.state.columnFilters.length > 0;
  const [openFilterId, setOpenFilterId] = useState<string | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: depend on `table.options.columns` (the consumer-supplied columnDefs ref) — `table` itself churns per render and would defeat the memo.
  const columns = useMemo(
    () => table.getAllColumns().filter((column) => column.getCanFilter()),
    [table.options.columns]
  );

  const onReset = useCallback(() => {
    table.resetColumnFilters();
  }, [table]);

  return (
    <Toolbar
      className={cn("w-full items-start justify-between", className)}
      orientation="horizontal"
      variant="ghost"
      {...props}
    >
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {columns.map((column) => (
          <DataTableToolbarFilter
            column={column}
            key={column.id}
            onOpenChange={(isOpen) =>
              setOpenFilterId(isOpen ? column.id : null)
            }
            open={openFilterId === column.id}
          />
        ))}
        {isFiltered && (
          <Button
            aria-label="Reset filters"
            onClick={onReset}
            size="sm"
            variant="destructive-outline"
          >
            <XIcon />
            Reset
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        {children}
        <DataTableViewOptions align="end" table={table} />
      </div>
    </Toolbar>
  );
}
interface DataTableToolbarFilterProps<TData extends RowData> {
  column: Column<DataTableFeatures, TData>;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

function DataTableToolbarFilter<TData extends RowData>({
  column,
  open,
  onOpenChange,
}: DataTableToolbarFilterProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const columnMeta = column.columnDef.meta;

  const onFilterRender = useCallback(() => {
    if (!columnMeta?.variant) return null;

    switch (columnMeta.variant) {
      case "text":
        return (
          <Input
            className="w-40 lg:w-56"
            onChange={(event) => column.setFilterValue(event.target.value)}
            placeholder={columnMeta.placeholder ?? columnMeta.label}
            size="sm"
            value={(column.getFilterValue() as string) ?? ""}
          />
        );

      case "number":
        return (
          <InputGroup className="w-30">
            <InputGroupInput
              inputMode="numeric"
              onChange={(event) => column.setFilterValue(event.target.value)}
              placeholder={columnMeta.placeholder ?? columnMeta.label}
              size="sm"
              type="number"
              value={(column.getFilterValue() as string) ?? ""}
            />
            {columnMeta.unit && (
              <InputGroupAddon align="inline-end">
                <InputGroupText>{columnMeta.unit}</InputGroupText>
              </InputGroupAddon>
            )}
          </InputGroup>
        );

      case "range":
        return (
          <DataTableSliderFilter
            column={column}
            onOpenChange={onOpenChange}
            open={open}
            title={columnMeta.label ?? column.id}
          />
        );

      case "date":
      case "dateRange":
        return (
          <DataTableDateFilter
            column={column}
            multiple={columnMeta.variant === "dateRange"}
            onOpenChange={onOpenChange}
            open={open}
            title={columnMeta.label ?? column.id}
          />
        );

      case "select":
      case "multiSelect":
        return (
          <DataTableFacetedFilter
            column={column}
            multiple={columnMeta.variant === "multiSelect"}
            onOpenChange={onOpenChange}
            open={open}
            options={columnMeta.options ?? []}
            title={columnMeta.label ?? column.id}
          />
        );

      default:
        return null;
    }
  }, [column, columnMeta, open, onOpenChange]);

  return onFilterRender();
}
