"use client";

import type { RowData } from "@tanstack/react-table";
import { PlusIcon } from "lucide-react";
import {
  type ComponentProps,
  type MouseEvent as ReactMouseEvent,
  useCallback,
} from "react";

import { DataGridColumnHeader } from "~/components/data/grid/column-header";
import { DataGridContextMenu } from "~/components/data/grid/context-menu";
import type { useDataGrid } from "~/components/data/grid/hooks/use-data-grid";
import { DataGridPasteDialog } from "~/components/data/grid/paste-dialog";
import { DataGridRow } from "~/components/data/grid/row";
import { DataGridSearch } from "~/components/data/grid/search";
import {
  flexRender,
  getColumnBorderVisibility,
} from "~/components/data/grid/utils";
import { getColumnPinningStyle } from "~/components/data/shared/get-column-pinning-style";

import { useAsRef } from "~/hooks/use-as-ref";

import { cn } from "~/lib/cn";

const EMPTY_CELL_SELECTION_SET = new Set<string>();

interface DataGridProps<TData extends RowData>
  extends ReturnType<typeof useDataGrid<TData>>,
    Omit<ComponentProps<"div">, "contextMenu"> {
  height?: number;
  label?: string;
  stretchColumns?: boolean;
}

export function DataGrid<TData extends RowData>({
  dataGridRef,
  headerRef,
  rowMapRef,
  footerRef,
  table,
  tableMeta,
  virtualTotalSize,
  virtualItems,
  measureElement,
  columns,
  columnSizeVars,
  searchState,
  searchMatchesByRow,
  activeSearchMatch,
  cellSelectionMap,
  focusedCell,
  editingCell,
  rowHeight,
  contextMenu,
  pasteDialog,
  onRowAdd: onRowAddProp,
  height = 600,
  label = "Data grid",
  stretchColumns = false,
  adjustLayout = false,
  className,
  ...props
}: DataGridProps<TData>) {
  // TanStack Virtual 3.14.9 is not React Compiler safe: its fix is the opt-in `directDomUpdates` option, which this version does not ship. TanStack Table no longer needs a carve-out (TanStack/table#5567 fixed in v9). See: https://github.com/TanStack/virtual/issues/736
  "use no memo";

  const rows = table.getRowModel().rows;
  const headerGroups = table.getHeaderGroups();
  const headerRowCount = headerGroups.length;
  const readOnly = tableMeta?.readOnly ?? false;
  const columnVisibility = table.state.columnVisibility;
  const columnPinning = table.state.columnPinning;

  const onRowAddRef = useAsRef(onRowAddProp);

  const onRowAdd = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      onRowAddRef.current?.(event);
    },
    [onRowAddRef]
  );

  const onDataGridContextMenu = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      event.preventDefault();
    },
    []
  );

  return (
    <div
      data-slot="grid-wrapper"
      {...props}
      className={cn("relative flex w-full flex-col", className)}
    >
      {searchState && <DataGridSearch {...searchState} />}
      <DataGridContextMenu
        columns={columns}
        contextMenu={contextMenu}
        tableMeta={tableMeta}
      />
      <DataGridPasteDialog pasteDialog={pasteDialog} tableMeta={tableMeta} />
      <div
        aria-colcount={columns.length}
        aria-label={label}
        aria-rowcount={headerRowCount + rows.length + (onRowAddProp ? 1 : 0)}
        className="relative grid select-none overflow-auto rounded-md border outline-hidden"
        data-slot="grid"
        onContextMenu={onDataGridContextMenu}
        ref={dataGridRef}
        role="grid"
        style={{
          ...columnSizeVars,
          maxHeight: `${height}px`,
        }}
        tabIndex={0}
      >
        <div
          className="sticky top-0 z-10 grid border-b bg-background"
          data-slot="grid-header"
          ref={headerRef}
          role="rowgroup"
        >
          {headerGroups.map((headerGroup, rowIndex) => (
            <div
              aria-rowindex={rowIndex + 1}
              className="flex w-full"
              data-slot="grid-header-row"
              key={headerGroup.id}
              role="row"
              tabIndex={-1}
            >
              {headerGroup.headers.map((header, colIndex) => {
                const sorting = table.state.sorting;
                const currentSort = sorting.find(
                  (sort) => sort.id === header.column.id
                );
                const isSortable = header.column.getCanSort();

                const nextHeader = headerGroup.headers[colIndex + 1];
                const isLastColumn =
                  colIndex === headerGroup.headers.length - 1;

                const { showEndBorder, showStartBorder } =
                  getColumnBorderVisibility({
                    column: header.column,
                    isLastColumn,
                    nextColumn: nextHeader?.column,
                  });

                return (
                  <div
                    aria-colindex={colIndex + 1}
                    aria-sort={
                      currentSort?.desc === false
                        ? "ascending"
                        : currentSort?.desc === true
                          ? "descending"
                          : isSortable
                            ? "none"
                            : undefined
                    }
                    className={cn("relative", {
                      "border-e":
                        showEndBorder && header.column.id !== "select",
                      "border-s":
                        showStartBorder && header.column.id !== "select",
                      grow: stretchColumns && header.column.id !== "select",
                    })}
                    data-slot="grid-header-cell"
                    key={header.id}
                    role="columnheader"
                    style={{
                      ...getColumnPinningStyle({ column: header.column }),
                      width: `calc(var(--header-${header.id}-size) * 1px)`,
                    }}
                    tabIndex={-1}
                  >
                    {header.isPlaceholder ? null : typeof header.column
                        .columnDef.header === "function" ? (
                      <div className="size-full px-3 py-1.5">
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </div>
                    ) : (
                      <DataGridColumnHeader header={header} table={table} />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div
          className="relative grid"
          data-slot="grid-body"
          role="rowgroup"
          style={{
            contain: adjustLayout ? "layout paint" : "strict",
            height: `${virtualTotalSize}px`,
          }}
        >
          {virtualItems.map((virtualItem) => {
            const row = rows[virtualItem.index];
            if (!row) return null;

            const cellSelectionKeys =
              cellSelectionMap?.get(virtualItem.index) ??
              EMPTY_CELL_SELECTION_SET;

            const searchMatchColumns =
              searchMatchesByRow?.get(virtualItem.index) ?? null;
            const isActiveSearchRow =
              activeSearchMatch?.rowIndex === virtualItem.index;

            return (
              <DataGridRow
                activeSearchMatch={isActiveSearchRow ? activeSearchMatch : null}
                adjustLayout={adjustLayout}
                cellSelectionKeys={cellSelectionKeys}
                columnPinning={columnPinning}
                columnVisibility={columnVisibility}
                editingCell={editingCell}
                focusedCell={focusedCell}
                headerRowCount={headerRowCount}
                key={row.id}
                measureElement={measureElement}
                readOnly={readOnly}
                row={row}
                rowHeight={rowHeight}
                rowMapRef={rowMapRef}
                searchMatchColumns={searchMatchColumns}
                stretchColumns={stretchColumns}
                tableMeta={tableMeta}
                virtualItem={virtualItem}
              />
            );
          })}
        </div>
        {!readOnly && onRowAdd && (
          <div
            className="sticky bottom-0 z-10 grid border-t bg-background"
            data-slot="grid-footer"
            ref={footerRef}
            role="rowgroup"
          >
            <div
              aria-rowindex={headerRowCount + rows.length + 1}
              className="flex w-full"
              data-slot="grid-add-row"
              role="row"
              tabIndex={-1}
            >
              <div
                role="gridcell"
                style={{
                  minWidth: table.getTotalSize(),
                  width: table.getTotalSize(),
                }}
                tabIndex={-1}
              >
                <button
                  className="relative flex h-9 w-full grow items-center bg-muted/30 text-inherit outline-hidden transition-colors hover:bg-muted/50 focus-visible:bg-muted/50"
                  onClick={onRowAdd}
                  type="button"
                >
                  <div className="sticky inset-s-0 flex items-center gap-2 px-3 text-muted-foreground">
                    <PlusIcon className="size-3.5" />
                    <span className="text-sm">Add row</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
