"use client";

import type {
  CellContext,
  ColumnDef,
  HeaderContext,
  RowData,
} from "@tanstack/react-table";
import {
  type ComponentProps,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useCallback,
  useId,
} from "react";

import type { DataGridFeatures } from "~/components/data/shared/features";

import { Checkbox } from "~/ui/checkbox";

import { cn } from "~/lib/cn";

type HitboxSize = "default" | "sm" | "lg";

interface DataGridSelectHitboxProps {
  children: ReactNode;
  debug?: boolean;
  htmlFor: string;
  onLabelClick?: (event: ReactMouseEvent<HTMLLabelElement>) => void;
  size?: HitboxSize;
}

function DataGridSelectHitbox({
  htmlFor,
  children,
  size,
  debug,
  onLabelClick,
}: DataGridSelectHitboxProps) {
  return (
    <div
      className={cn(
        "group relative -my-1.5 h-[calc(100%+0.75rem)] py-1.5",
        size === "default" && "-ms-3 -me-2 ps-3 pe-2",
        size === "sm" && "-ms-3 -me-1.5 ps-3 pe-1.5",
        size === "lg" && "-mx-3 px-3"
      )}
    >
      {children}
      {/* This label covers the checkbox, so it — not the checkbox — receives the user's real pointer event. The click it forwards to the checkbox is synthetic and always reports `shiftKey: false`, so shift-click range selection has to be read here. */}
      <label
        className={cn(
          "absolute inset-0 cursor-pointer",
          debug && "border border-destructive border-dashed bg-destructive/20"
        )}
        htmlFor={htmlFor}
        onClick={onLabelClick}
      >
        <span className="sr-only">Toggle row selection</span>
      </label>
    </div>
  );
}

interface DataGridSelectCheckboxProps
  extends Omit<ComponentProps<typeof Checkbox>, "id"> {
  debug?: boolean;
  hitboxSize?: HitboxSize;
  onLabelClick?: (event: ReactMouseEvent<HTMLLabelElement>) => void;
  rowNumber?: number;
}

function DataGridSelectCheckbox({
  rowNumber,
  hitboxSize,
  debug,
  checked,
  className,
  onLabelClick,
  ...props
}: DataGridSelectCheckboxProps) {
  const id = useId();

  if (rowNumber !== undefined) {
    return (
      <DataGridSelectHitbox
        debug={debug}
        htmlFor={id}
        onLabelClick={onLabelClick}
        size={hitboxSize}
      >
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-s-3 top-1.5 flex size-4 items-center justify-center text-muted-foreground text-xs tabular-nums transition-opacity group-hover:opacity-0",
            checked && "opacity-0"
          )}
        >
          {rowNumber}
        </div>
        <Checkbox
          checked={checked}
          className={cn(
            "relative transition-[box-shadow,border-color,opacity] hover:border-primary/50",
            "opacity-0 group-hover:opacity-100 data-checked:opacity-100",
            className
          )}
          id={id}
          {...props}
        />
      </DataGridSelectHitbox>
    );
  }

  return (
    <DataGridSelectHitbox
      debug={debug}
      htmlFor={id}
      onLabelClick={onLabelClick}
      size={hitboxSize}
    >
      <Checkbox
        checked={checked}
        className={cn(
          "relative transition-[box-shadow,border-color] hover:border-primary/50",
          className
        )}
        id={id}
        {...props}
      />
    </DataGridSelectHitbox>
  );
}

interface DataGridSelectHeaderProps<TData extends RowData>
  extends Pick<HeaderContext<DataGridFeatures, TData, unknown>, "table"> {
  debug?: boolean;
  hitboxSize?: HitboxSize;
  readOnly?: boolean;
}

function DataGridSelectHeader<TData extends RowData>({
  table,
  hitboxSize,
  readOnly,
  debug,
}: DataGridSelectHeaderProps<TData>) {
  // Same staleness as `DataGridSelectCell`: `table.getIsAllPageRowsSelected()` reads through a `table` prop whose identity does not change when selection does.
  "use no memo";

  const onCheckedChange = useCallback(
    (value: boolean) => table.toggleAllPageRowsSelected(value),
    [table]
  );

  if (readOnly) {
    return (
      <div className="mt-1 flex items-center ps-1 text-muted-foreground text-sm">
        #
      </div>
    );
  }

  return (
    <DataGridSelectCheckbox
      aria-label="Select all"
      checked={table.getIsAllPageRowsSelected()}
      debug={debug}
      hitboxSize={hitboxSize}
      indeterminate={
        !table.getIsAllPageRowsSelected() && table.getIsSomePageRowsSelected()
      }
      onCheckedChange={onCheckedChange}
    />
  );
}

interface DataGridSelectCellProps<TData extends RowData>
  extends Pick<CellContext<DataGridFeatures, TData, unknown>, "row" | "table"> {
  debug?: boolean;
  enableRowMarkers?: boolean;
  hitboxSize?: HitboxSize;
  readOnly?: boolean;
}

function DataGridSelectCell<TData extends RowData>({
  row,
  table,
  hitboxSize,
  enableRowMarkers,
  readOnly,
  debug,
}: DataGridSelectCellProps<TData>) {
  // `row.getIsSelected()` is a getter over the table's selection atom, but `row` keeps a stable identity across selection changes — the Compiler memoizes this component on `row` and never re-reads it, leaving the checkbox visually stuck while the row's own `aria-selected` updates. v9 fixed the table instance's interior mutability, not the staleness of a getter read behind an unchanged prop.
  "use no memo";

  const meta = table.options.meta;
  const rowNumber = enableRowMarkers
    ? (meta?.getRowNumber?.(row.id) ?? row.index + 1)
    : undefined;

  const onCheckedChange = useCallback(
    (value: boolean) => {
      if (meta?.onRowSelect) {
        meta.onRowSelect(row.id, value, false);
      } else {
        row.toggleSelected(value);
      }
    },
    [meta, row]
  );

  // Shift-click arrives on the label overlay, not the checkbox — see `DataGridSelectHitbox`. `preventDefault` stops the label forwarding a second, non-shift click to the checkbox, which would immediately toggle the anchor row back off and collapse the range.
  const onShiftSelect = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      if (!event.shiftKey) return;
      event.preventDefault();
      meta?.onRowSelect?.(row.id, !row.getIsSelected(), true);
    },
    [meta, row]
  );

  if (readOnly) {
    return (
      <div className="flex items-center ps-1 text-muted-foreground text-xs tabular-nums">
        {rowNumber ?? row.index + 1}
      </div>
    );
  }

  return (
    <DataGridSelectCheckbox
      aria-label={rowNumber ? `Select row ${rowNumber}` : "Select row"}
      checked={row.getIsSelected()}
      debug={debug}
      hitboxSize={hitboxSize}
      onCheckedChange={onCheckedChange}
      onClick={onShiftSelect}
      onLabelClick={onShiftSelect}
      rowNumber={rowNumber}
    />
  );
}

interface GetDataGridSelectColumnOptions<TData extends RowData>
  extends Omit<
    Partial<ColumnDef<DataGridFeatures, TData>>,
    "id" | "header" | "cell"
  > {
  debug?: boolean;
  enableRowMarkers?: boolean;
  hitboxSize?: HitboxSize;
  readOnly?: boolean;
}

export function getDataGridSelectColumn<TData extends RowData>({
  size = 40,
  hitboxSize = "default",
  enableHiding = false,
  enableResizing = false,
  enableSorting = false,
  enableRowMarkers = false,
  readOnly = false,
  debug = false,
  ...props
}: GetDataGridSelectColumnOptions<TData> = {}): ColumnDef<
  DataGridFeatures,
  TData
> {
  return {
    cell: ({ row, table }) => (
      <DataGridSelectCell
        debug={debug}
        enableRowMarkers={enableRowMarkers}
        hitboxSize={hitboxSize}
        readOnly={readOnly}
        row={row}
        table={table}
      />
    ),
    enableHiding,
    enableResizing,
    enableSorting,
    header: ({ table }) => (
      <DataGridSelectHeader
        debug={debug}
        hitboxSize={hitboxSize}
        readOnly={readOnly}
        table={table}
      />
    ),
    id: "select",
    size,
    ...props,
  };
}
