"use client";

import type {
  ColumnPinningState,
  ColumnVisibilityState,
  ExtractTableMeta,
  Row,
  RowData,
} from "@tanstack/react-table";
import type { VirtualItem } from "@tanstack/react-virtual";
import {
  type ComponentProps,
  memo,
  type RefObject,
  useCallback,
  useMemo,
} from "react";

import { DataGridCell } from "~/components/data/grid/cell";
import type {
  CellPosition,
  RowHeightValue,
} from "~/components/data/grid/types";
import {
  flexRender,
  getCellKey,
  getColumnBorderVisibility,
  getRowHeightValue,
} from "~/components/data/grid/utils";
import type { DataGridFeatures } from "~/components/data/shared/features";
import { getColumnPinningStyle } from "~/components/data/shared/get-column-pinning-style";

import { useComposedRefs } from "~/ui/lib/compose-refs";

import { cn } from "~/lib/cn";

interface DataGridRowProps<TData extends RowData>
  extends ComponentProps<"div"> {
  activeSearchMatch: CellPosition | null;
  adjustLayout: boolean;
  cellSelectionKeys: Set<string>;
  columnPinning: ColumnPinningState;
  columnVisibility: ColumnVisibilityState;
  editingCell: CellPosition | null;
  focusedCell: CellPosition | null;
  headerRowCount: number;
  measureElement: (node: Element | null) => void;
  readOnly: boolean;
  row: Row<DataGridFeatures, TData>;
  rowHeight: RowHeightValue;
  rowMapRef: RefObject<Map<number, HTMLDivElement>>;
  searchMatchColumns: Set<string> | null;
  stretchColumns: boolean;
  tableMeta: ExtractTableMeta<DataGridFeatures, TData>;
  virtualItem: VirtualItem;
}

// kept memo: hot path — virtualized rows would re-render on any grid state
// change; custom comparator gates on row-specific props only (Compiler default
// Object.is would still re-render due to fresh prop objects)
export const DataGridRow = memo(DataGridRowImpl, (prev, next) => {
  const prevRowIndex = prev.virtualItem.index;
  const nextRowIndex = next.virtualItem.index;

  // Re-render if row identity changed
  if (prev.row.id !== next.row.id) {
    return false;
  }

  // Re-render if row data (original) reference changed
  if (prev.row.original !== next.row.original) {
    return false;
  }

  // Re-render if virtual position changed (handles transform updates)
  if (prev.virtualItem.start !== next.virtualItem.start) {
    return false;
  }

  // Re-render if focus state changed for this row
  const prevHasFocus = prev.focusedCell?.rowIndex === prevRowIndex;
  const nextHasFocus = next.focusedCell?.rowIndex === nextRowIndex;

  if (prevHasFocus !== nextHasFocus) {
    return false;
  }

  // Re-render if focused column changed within this row
  if (nextHasFocus && prevHasFocus) {
    if (prev.focusedCell?.columnId !== next.focusedCell?.columnId) {
      return false;
    }
  }

  // Re-render if editing state changed for this row
  const prevHasEditing = prev.editingCell?.rowIndex === prevRowIndex;
  const nextHasEditing = next.editingCell?.rowIndex === nextRowIndex;

  if (prevHasEditing !== nextHasEditing) {
    return false;
  }

  // Re-render if editing column changed within this row
  if (nextHasEditing && prevHasEditing) {
    if (prev.editingCell?.columnId !== next.editingCell?.columnId) {
      return false;
    }
  }

  // Re-render if this row's selected cells changed
  // Using stable Set reference that only includes this row's cells
  if (prev.cellSelectionKeys !== next.cellSelectionKeys) {
    return false;
  }

  // Re-render if column visibility changed
  if (prev.columnVisibility !== next.columnVisibility) {
    return false;
  }

  // Re-render if row height changed
  if (prev.rowHeight !== next.rowHeight) {
    return false;
  }

  // Re-render if column pinning state changed
  if (prev.columnPinning !== next.columnPinning) {
    return false;
  }

  // Re-render if readOnly changed
  if (prev.readOnly !== next.readOnly) {
    return false;
  }

  // Re-render if search match columns changed for this row
  if (prev.searchMatchColumns !== next.searchMatchColumns) {
    return false;
  }

  // Re-render if active search match changed for this row
  if (prev.activeSearchMatch?.columnId !== next.activeSearchMatch?.columnId) {
    return false;
  }

  // Re-render if adjustLayout state changed
  if (prev.adjustLayout !== next.adjustLayout) {
    return false;
  }

  // Re-render if stretchColumns changed
  if (prev.stretchColumns !== next.stretchColumns) {
    return false;
  }

  // Skip re-render - props are equal
  return true;
}) as typeof DataGridRowImpl;

function DataGridRowImpl<TData extends RowData>({
  row,
  tableMeta,
  virtualItem,
  measureElement,
  rowMapRef,
  rowHeight,
  columnVisibility,
  columnPinning,
  focusedCell,
  editingCell,
  cellSelectionKeys,
  searchMatchColumns,
  activeSearchMatch,
  readOnly,
  stretchColumns,
  adjustLayout,
  headerRowCount,
  className,
  style,
  ref,
  ...props
}: DataGridRowProps<TData>) {
  // TanStack Virtual 3.14.9 is not React Compiler safe: its fix is the opt-in `directDomUpdates` option, which this version does not ship. TanStack Table no longer needs a carve-out (TanStack/table#5567 fixed in v9). See: https://github.com/TanStack/virtual/issues/736
  "use no memo";

  const virtualRowIndex = virtualItem.index;

  const onRowChange = useCallback(
    (node: HTMLDivElement | null) => {
      if (typeof virtualRowIndex === "undefined") return;

      if (node) {
        measureElement(node);
        rowMapRef.current?.set(virtualRowIndex, node);
      } else {
        rowMapRef.current?.delete(virtualRowIndex);
      }
    },
    [virtualRowIndex, measureElement, rowMapRef]
  );

  const rowRef = useComposedRefs(ref, onRowChange);

  const isRowSelected = row.getIsSelected();
  const isSelectionEnabled = Boolean(tableMeta.onRowSelect);

  // Memoize visible cells to avoid recreating cell array on every render
  // Though TanStack returns new Cell wrappers, memoizing the array helps React's reconciliation
  // biome-ignore lint/correctness/useExhaustiveDependencies: columnVisibility and columnPinning are used for calculating the visible cells
  const visibleCells = useMemo(
    () => row.getVisibleCells(),
    [row, columnVisibility, columnPinning]
  );

  return (
    <div
      aria-rowindex={virtualRowIndex + headerRowCount + 1}
      aria-selected={isSelectionEnabled ? isRowSelected : undefined}
      data-index={virtualRowIndex}
      data-slot="grid-row"
      key={row.id}
      role="row"
      tabIndex={-1}
      {...props}
      className={cn(
        "absolute flex w-full border-b [content-visibility:auto]",
        !adjustLayout && "will-change-transform",
        className
      )}
      ref={rowRef}
      style={{
        height: `${getRowHeightValue(rowHeight)}px`,
        ...(adjustLayout
          ? { top: `${virtualItem.start}px` }
          : { transform: `translateY(${virtualItem.start}px)` }),
        ...style,
      }}
    >
      {visibleCells.map((cell, colIndex) => {
        const columnId = cell.column.id;

        const isCellFocused =
          focusedCell?.rowIndex === virtualRowIndex &&
          focusedCell?.columnId === columnId;
        const isCellEditing =
          editingCell?.rowIndex === virtualRowIndex &&
          editingCell?.columnId === columnId;
        const isCellSelected =
          cellSelectionKeys?.has(getCellKey(virtualRowIndex, columnId)) ??
          false;

        const isSearchMatch = searchMatchColumns?.has(columnId) ?? false;
        const isActiveSearchMatch = activeSearchMatch?.columnId === columnId;

        const nextCell = visibleCells[colIndex + 1];
        const isLastColumn = colIndex === visibleCells.length - 1;
        const { showEndBorder, showStartBorder } = getColumnBorderVisibility({
          column: cell.column,
          isLastColumn,
          nextColumn: nextCell?.column,
        });

        return (
          <div
            aria-colindex={colIndex + 1}
            className={cn({
              "border-e": showEndBorder && columnId !== "select",
              "border-s": showStartBorder && columnId !== "select",
              grow: stretchColumns && columnId !== "select",
            })}
            data-highlighted={isCellFocused ? "" : undefined}
            data-slot="grid-cell"
            key={cell.id}
            role="gridcell"
            style={{
              ...getColumnPinningStyle({ column: cell.column }),
              width: `calc(var(--col-${columnId}-size) * 1px)`,
            }}
            tabIndex={-1}
          >
            {typeof cell.column.columnDef.header === "function" ? (
              <div
                className={cn("size-full px-3 py-1.5", {
                  "bg-primary/10": isRowSelected,
                })}
              >
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </div>
            ) : (
              <DataGridCell
                cell={cell}
                columnId={columnId}
                isActiveSearchMatch={isActiveSearchMatch}
                isEditing={isCellEditing}
                isFocused={isCellFocused}
                isSearchMatch={isSearchMatch}
                isSelected={isCellSelected}
                readOnly={readOnly}
                rowHeight={rowHeight}
                rowIndex={virtualRowIndex}
                tableMeta={tableMeta}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
