import type { Column, RowData, useTable } from "@tanstack/react-table";
import type { Virtualizer } from "@tanstack/react-virtual";
import { type RefObject, useCallback, useRef } from "react";

import type { DataGridStore } from "~/components/data/grid/hooks/_store";
import {
  HORIZONTAL_PAGE_SIZE,
  VIEWPORT_OFFSET,
} from "~/components/data/grid/hooks/_store";
import type {
  CellPosition,
  CellUpdate,
  NavigationDirection,
  RowHeightValue,
} from "~/components/data/grid/types";
import {
  getCellKey,
  getEmptyCellValue,
  getRowHeightValue,
  getScrollDirection,
  parseCellKey,
  scrollCellIntoView,
} from "~/components/data/grid/utils";
import type { DataGridFeatures } from "~/components/data/shared/features";

interface UseDataGridKeyboardParams<TData extends RowData> {
  blurCell: () => void;
  cellMapRef: RefObject<Map<string, HTMLDivElement>>;
  dataGridRef: RefObject<HTMLDivElement | null>;
  focusCell: (rowIndex: number, columnId: string) => void;
  footerRef: RefObject<HTMLDivElement | null>;
  headerRef: RefObject<HTMLDivElement | null>;
  navigableColumnIds: string[];
  onCellsCopy: () => void | Promise<void>;
  onCellsCut: () => void | Promise<void>;
  onCellsPaste: () => void | Promise<void>;
  onDataUpdate: (updates: CellUpdate | CellUpdate[]) => void;
  onNavigateToNextMatch: () => void;
  onNavigateToPrevMatch: () => void;
  onRowsDelete: (rowIndices: number[]) => void | Promise<void>;
  onScrollToRow: (opts: Partial<CellPosition>) => Promise<void>;
  onSelectionClear: () => void;
  propsRef: RefObject<{
    data: readonly TData[];
    enablePaste?: boolean;
    enableSearch?: boolean;
    onRowAdd?: (
      event?: import("react").MouseEvent<HTMLDivElement>
    ) => Partial<CellPosition> | Promise<Partial<CellPosition> | null> | null;
    onRowsDelete?: (
      rows: TData[],
      rowIndices: number[]
    ) => void | Promise<void>;
    readOnly?: boolean;
  }>;
  restoreFocus: (element: HTMLDivElement | null) => void;
  rowHeight: RowHeightValue;
  rowMapRef: RefObject<Map<number, HTMLDivElement>>;
  rowVirtualizerRef: RefObject<Virtualizer<HTMLDivElement, Element> | null>;
  selectAll: () => void;
  selectRange: (
    start: CellPosition,
    end: CellPosition,
    isSelecting?: boolean
  ) => void;
  store: DataGridStore;
  tableRef: RefObject<ReturnType<
    typeof useTable<DataGridFeatures, TData>
  > | null>;
}

export function useDataGridKeyboard<TData extends RowData>({
  blurCell,
  cellMapRef,
  dataGridRef,
  focusCell,
  footerRef,
  headerRef,
  navigableColumnIds,
  onCellsCopy,
  onCellsCut,
  onCellsPaste,
  onDataUpdate,
  onNavigateToNextMatch,
  onNavigateToPrevMatch,
  onRowsDelete,
  onScrollToRow,
  onSelectionClear,
  propsRef,
  restoreFocus,
  rowHeight,
  rowMapRef,
  rowVirtualizerRef,
  selectAll,
  selectRange,
  store,
  tableRef,
}: UseDataGridKeyboardParams<TData>) {
  // TanStack Virtual 3.14.9 is not React Compiler safe: its fix is the opt-in `directDomUpdates` option, which this version does not ship. TanStack Table no longer needs a carve-out (TanStack/table#5567 fixed in v9). See: https://github.com/TanStack/virtual/issues/736
  "use no memo";

  // Cached id→column Map; rebuilt only when `tableColumns` array identity
  // changes, avoiding per-keydown allocation in the Delete/Backspace branch.
  const columnByIdCacheRef = useRef<{
    columns: Column<DataGridFeatures, TData, unknown>[] | null;
    map: Map<string, Column<DataGridFeatures, TData, unknown>>;
  }>({ columns: null, map: new Map() });

  const navigateCell = useCallback(
    (direction: NavigationDirection) => {
      const currentState = store.getState();
      if (!currentState.focusedCell) return;

      const { rowIndex, columnId } = currentState.focusedCell;
      const currentColIndex = navigableColumnIds.indexOf(columnId);
      const rowVirtualizer = rowVirtualizerRef.current;
      const currentTable = tableRef.current;
      const rows = currentTable?.getRowModel().rows ?? [];
      const rowCount = rows.length;

      let newRowIndex = rowIndex;
      let newColumnId = columnId;

      switch (direction) {
        case "up":
          newRowIndex = Math.max(0, rowIndex - 1);
          break;
        case "down":
          newRowIndex = Math.min(rowCount - 1, rowIndex + 1);
          break;
        case "left":
          if (currentColIndex > 0) {
            const prevColumnId = navigableColumnIds[currentColIndex - 1];
            if (prevColumnId) newColumnId = prevColumnId;
          }
          break;
        case "right":
          if (currentColIndex < navigableColumnIds.length - 1) {
            const nextColumnId = navigableColumnIds[currentColIndex + 1];
            if (nextColumnId) newColumnId = nextColumnId;
          }
          break;
        case "home":
          if (navigableColumnIds.length > 0) {
            newColumnId = navigableColumnIds[0] ?? columnId;
          }
          break;
        case "end":
          if (navigableColumnIds.length > 0) {
            newColumnId = navigableColumnIds.at(-1) ?? columnId;
          }
          break;
        case "ctrl+home":
          newRowIndex = 0;
          if (navigableColumnIds.length > 0) {
            newColumnId = navigableColumnIds[0] ?? columnId;
          }
          break;
        case "ctrl+end":
          newRowIndex = Math.max(0, rowCount - 1);
          if (navigableColumnIds.length > 0) {
            newColumnId = navigableColumnIds.at(-1) ?? columnId;
          }
          break;
        case "ctrl+up":
          newRowIndex = 0;
          break;
        case "ctrl+down":
          newRowIndex = Math.max(0, rowCount - 1);
          break;
        case "pageup":
          if (rowVirtualizer) {
            const visibleRange = rowVirtualizer.getVirtualItems();
            const pageSize = visibleRange.length ?? 10;
            newRowIndex = Math.max(0, rowIndex - pageSize);
          } else {
            newRowIndex = Math.max(0, rowIndex - 10);
          }
          break;
        case "pagedown":
          if (rowVirtualizer) {
            const visibleRange = rowVirtualizer.getVirtualItems();
            const pageSize = visibleRange.length ?? 10;
            newRowIndex = Math.min(rowCount - 1, rowIndex + pageSize);
          } else {
            newRowIndex = Math.min(rowCount - 1, rowIndex + 10);
          }
          break;
        case "pageleft":
          if (currentColIndex > 0) {
            const targetIndex = Math.max(
              0,
              currentColIndex - HORIZONTAL_PAGE_SIZE
            );
            const targetColumnId = navigableColumnIds[targetIndex];
            if (targetColumnId) newColumnId = targetColumnId;
          }
          break;
        case "pageright":
          if (currentColIndex < navigableColumnIds.length - 1) {
            const targetIndex = Math.min(
              navigableColumnIds.length - 1,
              currentColIndex + HORIZONTAL_PAGE_SIZE
            );
            const targetColumnId = navigableColumnIds[targetIndex];
            if (targetColumnId) newColumnId = targetColumnId;
          }
          break;
        default:
          break;
      }

      if (newRowIndex !== rowIndex || newColumnId !== columnId) {
        focusCell(newRowIndex, newColumnId);

        // Calculate and apply scrolls synchronously to avoid flashing
        const container = dataGridRef.current;
        if (!container) return;

        const targetRow = rowMapRef.current.get(newRowIndex);
        const cellKey = getCellKey(newRowIndex, newColumnId);
        const targetCell = cellMapRef.current.get(cellKey);

        // If target row is not rendered, scroll it into view first
        if (!targetRow) {
          if (rowVirtualizer) {
            const align =
              direction === "up" ||
              direction === "pageup" ||
              direction === "ctrl+up" ||
              direction === "ctrl+home"
                ? "start"
                : direction === "down" ||
                    direction === "pagedown" ||
                    direction === "ctrl+down" ||
                    direction === "ctrl+end"
                  ? "end"
                  : "center";

            rowVirtualizer.scrollToIndex(newRowIndex, { align });

            // Wait for row to render before horizontal scroll
            if (newColumnId !== columnId) {
              requestAnimationFrame(() => {
                const cellKeyRetry = getCellKey(newRowIndex, newColumnId);
                const targetCellRetry = cellMapRef.current.get(cellKeyRetry);

                if (targetCellRetry) {
                  const scrollDirection = getScrollDirection(direction);

                  scrollCellIntoView({
                    container,
                    direction: scrollDirection,
                    tableRef,
                    targetCell: targetCellRetry,
                    viewportOffset: VIEWPORT_OFFSET,
                  });
                }
              });
            }
          } else {
            // Fallback: use direct scroll calculation when virtualizer is not available
            const rowHeightValue = getRowHeightValue(rowHeight);
            const estimatedScrollTop = newRowIndex * rowHeightValue;
            container.scrollTop = estimatedScrollTop;
          }

          return;
        }

        // Vertical scrolling for rendered rows that changed
        if (newRowIndex !== rowIndex && targetRow) {
          requestAnimationFrame(() => {
            const containerRect = container.getBoundingClientRect();
            const headerHeight =
              headerRef.current?.getBoundingClientRect().height ?? 0;
            const footerHeight =
              footerRef.current?.getBoundingClientRect().height ?? 0;
            const viewportTop =
              containerRect.top + headerHeight + VIEWPORT_OFFSET;
            const viewportBottom =
              containerRect.bottom - footerHeight - VIEWPORT_OFFSET;

            const rowRect = targetRow.getBoundingClientRect();
            const isFullyVisible =
              rowRect.top >= viewportTop && rowRect.bottom <= viewportBottom;

            if (!isFullyVisible) {
              // Only apply vertical scroll for vertical navigation
              const isVerticalNavigation =
                direction === "up" ||
                direction === "down" ||
                direction === "pageup" ||
                direction === "pagedown" ||
                direction === "ctrl+up" ||
                direction === "ctrl+down" ||
                direction === "ctrl+home" ||
                direction === "ctrl+end";

              if (isVerticalNavigation) {
                if (
                  direction === "down" ||
                  direction === "pagedown" ||
                  direction === "ctrl+down" ||
                  direction === "ctrl+end"
                ) {
                  container.scrollTop += rowRect.bottom - viewportBottom;
                } else {
                  container.scrollTop -= viewportTop - rowRect.top;
                }
              }
            }
          });
        }

        // Horizontal scrolling for rendered cells
        if (newColumnId !== columnId && targetCell) {
          requestAnimationFrame(() => {
            const scrollDirection = getScrollDirection(direction);

            scrollCellIntoView({
              container,
              direction: scrollDirection,
              tableRef,
              targetCell,
              viewportOffset: VIEWPORT_OFFSET,
            });
          });
        }
      }
    },
    [
      store,
      navigableColumnIds,
      focusCell,
      rowHeight,
      cellMapRef,
      dataGridRef,
      footerRef,
      headerRef,
      rowMapRef,
      rowVirtualizerRef,
      tableRef,
    ]
  );

  const onDataGridKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const currentState = store.getState();
      const { key, ctrlKey, metaKey, shiftKey, altKey } = event;
      const isCtrlPressed = ctrlKey || metaKey;

      if (
        propsRef.current.enableSearch &&
        currentState.searchOpen &&
        !currentState.editingCell
      ) {
        if (key === "Enter") {
          event.preventDefault();
          if (shiftKey) {
            onNavigateToPrevMatch();
          } else {
            onNavigateToNextMatch();
          }
          return;
        }
        return;
      }

      // Cell editing keyboard events (Enter, Tab, Escape) are handled by the cell variants
      // to ensure proper value commitment before navigation
      if (currentState.editingCell) return;

      if (
        isCtrlPressed &&
        (key === "Backspace" || key === "Delete") &&
        !propsRef.current.readOnly &&
        propsRef.current.onRowsDelete
      ) {
        const rowIndices = new Set<number>();

        const selectedRowIds = Object.keys(currentState.rowSelection);
        if (selectedRowIds.length > 0) {
          const currentTable = tableRef.current;
          const rows = currentTable?.getRowModel().rows ?? [];
          for (const row of rows) {
            if (currentState.rowSelection[row.id]) {
              rowIndices.add(row.index);
            }
          }
        } else if (currentState.selectionState.selectedCells.size > 0) {
          for (const cellKey of currentState.selectionState.selectedCells) {
            const { rowIndex } = parseCellKey(cellKey);
            rowIndices.add(rowIndex);
          }
        } else if (currentState.focusedCell) {
          rowIndices.add(currentState.focusedCell.rowIndex);
        }

        if (rowIndices.size > 0) {
          event.preventDefault();
          onRowsDelete(Array.from(rowIndices));
        }
        return;
      }

      if (!currentState.focusedCell) return;

      let direction: NavigationDirection | null = null;

      if (isCtrlPressed && !shiftKey && key === "a") {
        event.preventDefault();
        selectAll();
        return;
      }

      if (isCtrlPressed && !shiftKey && key === "c") {
        event.preventDefault();
        onCellsCopy();
        return;
      }

      if (
        isCtrlPressed &&
        !shiftKey &&
        key === "x" &&
        !propsRef.current.readOnly
      ) {
        event.preventDefault();
        onCellsCut();
        return;
      }

      if (
        propsRef.current.enablePaste &&
        isCtrlPressed &&
        !shiftKey &&
        key === "v" &&
        !propsRef.current.readOnly
      ) {
        event.preventDefault();
        onCellsPaste();
        return;
      }

      if (
        (key === "Delete" || key === "Backspace") &&
        !isCtrlPressed &&
        !propsRef.current.readOnly
      ) {
        const cellsToClear =
          currentState.selectionState.selectedCells.size > 0
            ? Array.from(currentState.selectionState.selectedCells)
            : currentState.focusedCell
              ? [
                  getCellKey(
                    currentState.focusedCell.rowIndex,
                    currentState.focusedCell.columnId
                  ),
                ]
              : [];

        if (cellsToClear.length > 0) {
          event.preventDefault();

          const updates: Array<{
            rowIndex: number;
            columnId: string;
            value: unknown;
          }> = [];

          const currentTable = tableRef.current;
          const tableColumns = currentTable?.getAllColumns() ?? [];
          let columnById = columnByIdCacheRef.current.map;
          if (columnByIdCacheRef.current.columns !== tableColumns) {
            columnById = new Map(tableColumns.map((c) => [c.id, c]));
            columnByIdCacheRef.current = {
              columns: tableColumns,
              map: columnById,
            };
          }

          for (const cellKey of cellsToClear) {
            const { rowIndex, columnId } = parseCellKey(cellKey);
            const column = columnById.get(columnId);
            const cellVariant = column?.columnDef?.meta?.cell?.variant;
            const emptyValue = getEmptyCellValue(cellVariant);
            updates.push({ columnId, rowIndex, value: emptyValue });
          }

          onDataUpdate(updates);

          if (currentState.selectionState.selectedCells.size > 0) {
            onSelectionClear();
          }

          if (currentState.cutCells.size > 0) {
            store.setState("cutCells", new Set());
          }
        }
        return;
      }

      if (
        key === "Enter" &&
        shiftKey &&
        !propsRef.current.readOnly &&
        propsRef.current.onRowAdd
      ) {
        event.preventDefault();
        const currentColumnId = currentState.focusedCell.columnId;
        const appendedRowIndex = propsRef.current.data.length;

        Promise.resolve(propsRef.current.onRowAdd())
          .then((result) => {
            if (result === null) return;

            onSelectionClear();

            const targetRowIndex = result.rowIndex ?? appendedRowIndex;
            const targetColumnId = result.columnId ?? currentColumnId;

            onScrollToRow({
              columnId: targetColumnId,
              rowIndex: targetRowIndex,
            });
          })
          .catch(() => {
            // Callback threw an error, don't proceed with scroll/focus
          });
        return;
      }

      switch (key) {
        case "ArrowUp":
          if (altKey && !isCtrlPressed && !shiftKey) {
            direction = "pageup";
          } else if (isCtrlPressed && shiftKey) {
            const selectionEdge =
              currentState.selectionState.selectionRange?.end ||
              currentState.focusedCell;
            const currentColIndex = navigableColumnIds.indexOf(
              selectionEdge.columnId
            );
            const selectionStart =
              currentState.selectionState.selectionRange?.start ||
              currentState.focusedCell;

            selectRange(selectionStart, {
              columnId:
                navigableColumnIds[currentColIndex] ?? selectionEdge.columnId,
              rowIndex: 0,
            });

            const rowVirtualizer = rowVirtualizerRef.current;
            if (rowVirtualizer) {
              rowVirtualizer.scrollToIndex(0, { align: "start" });
            }

            restoreFocus(dataGridRef.current);

            event.preventDefault();
            return;
          } else if (isCtrlPressed && !shiftKey) {
            direction = "ctrl+up";
          } else {
            direction = "up";
          }
          break;
        case "ArrowDown":
          if (altKey && !isCtrlPressed && !shiftKey) {
            direction = "pagedown";
          } else if (isCtrlPressed && shiftKey) {
            const rowCount =
              tableRef.current?.getRowModel().rows.length ||
              propsRef.current.data.length;
            const selectionEdge =
              currentState.selectionState.selectionRange?.end ||
              currentState.focusedCell;
            const currentColIndex = navigableColumnIds.indexOf(
              selectionEdge.columnId
            );
            const selectionStart =
              currentState.selectionState.selectionRange?.start ||
              currentState.focusedCell;

            selectRange(selectionStart, {
              columnId:
                navigableColumnIds[currentColIndex] ?? selectionEdge.columnId,
              rowIndex: Math.max(0, rowCount - 1),
            });

            const rowVirtualizer = rowVirtualizerRef.current;
            if (rowVirtualizer) {
              rowVirtualizer.scrollToIndex(Math.max(0, rowCount - 1), {
                align: "end",
              });
            }

            restoreFocus(dataGridRef.current);

            event.preventDefault();
            return;
          } else if (isCtrlPressed && !shiftKey) {
            direction = "ctrl+down";
          } else {
            direction = "down";
          }
          break;
        case "ArrowLeft":
          if (isCtrlPressed && shiftKey) {
            const selectionEdge =
              currentState.selectionState.selectionRange?.end ||
              currentState.focusedCell;
            const selectionStart =
              currentState.selectionState.selectionRange?.start ||
              currentState.focusedCell;
            const targetColumnId = navigableColumnIds[0];

            if (targetColumnId) {
              selectRange(selectionStart, {
                columnId: targetColumnId,
                rowIndex: selectionEdge.rowIndex,
              });

              const container = dataGridRef.current;
              const cellKey = getCellKey(
                selectionEdge.rowIndex,
                targetColumnId
              );
              const targetCell = cellMapRef.current.get(cellKey);
              if (container && targetCell) {
                scrollCellIntoView({
                  container,
                  direction: "home",
                  tableRef,
                  targetCell,
                  viewportOffset: VIEWPORT_OFFSET,
                });
              }

              restoreFocus(container);
            }
            event.preventDefault();
            return;
          }
          if (isCtrlPressed && !shiftKey) {
            direction = "home";
          } else {
            direction = "left";
          }
          break;
        case "ArrowRight":
          if (isCtrlPressed && shiftKey) {
            const selectionEdge =
              currentState.selectionState.selectionRange?.end ||
              currentState.focusedCell;
            const selectionStart =
              currentState.selectionState.selectionRange?.start ||
              currentState.focusedCell;
            const targetColumnId = navigableColumnIds.at(-1);

            if (targetColumnId) {
              selectRange(selectionStart, {
                columnId: targetColumnId,
                rowIndex: selectionEdge.rowIndex,
              });

              const container = dataGridRef.current;
              const cellKey = getCellKey(
                selectionEdge.rowIndex,
                targetColumnId
              );
              const targetCell = cellMapRef.current.get(cellKey);
              if (container && targetCell) {
                scrollCellIntoView({
                  container,
                  direction: "end",
                  tableRef,
                  targetCell,
                  viewportOffset: VIEWPORT_OFFSET,
                });
              }

              restoreFocus(container);
            }
            event.preventDefault();
            return;
          }
          if (isCtrlPressed && !shiftKey) {
            direction = "end";
          } else {
            direction = "right";
          }
          break;
        case "Home":
          direction = isCtrlPressed ? "ctrl+home" : "home";
          break;
        case "End":
          direction = isCtrlPressed ? "ctrl+end" : "end";
          break;
        case "PageUp":
          direction = altKey ? "pageleft" : "pageup";
          break;
        case "PageDown":
          direction = altKey ? "pageright" : "pagedown";
          break;
        case "Escape":
          event.preventDefault();
          if (
            currentState.selectionState.selectedCells.size > 0 ||
            Object.keys(currentState.rowSelection).length > 0
          ) {
            onSelectionClear();
          } else {
            blurCell();
          }
          return;
        case "Tab":
          event.preventDefault();
          direction = event.shiftKey ? "left" : "right";
          break;
        default:
          break;
      }

      if (direction) {
        event.preventDefault();

        if (shiftKey && key !== "Tab" && currentState.focusedCell) {
          const selectionEdge =
            currentState.selectionState.selectionRange?.end ||
            currentState.focusedCell;

          const currentColIndex = navigableColumnIds.indexOf(
            selectionEdge.columnId
          );
          let newRowIndex = selectionEdge.rowIndex;
          let newColumnId = selectionEdge.columnId;

          const rowCount =
            tableRef.current?.getRowModel().rows.length ||
            propsRef.current.data.length;

          switch (direction) {
            case "up":
              newRowIndex = Math.max(0, selectionEdge.rowIndex - 1);
              break;
            case "down":
              newRowIndex = Math.min(rowCount - 1, selectionEdge.rowIndex + 1);
              break;
            case "left":
              if (currentColIndex > 0) {
                const prevColumnId = navigableColumnIds[currentColIndex - 1];
                if (prevColumnId) newColumnId = prevColumnId;
              }
              break;
            case "right":
              if (currentColIndex < navigableColumnIds.length - 1) {
                const nextColumnId = navigableColumnIds[currentColIndex + 1];
                if (nextColumnId) newColumnId = nextColumnId;
              }
              break;
            case "home":
              if (navigableColumnIds.length > 0) {
                newColumnId = navigableColumnIds[0] ?? newColumnId;
              }
              break;
            case "end":
              if (navigableColumnIds.length > 0) {
                newColumnId = navigableColumnIds.at(-1) ?? newColumnId;
              }
              break;
            default:
              break;
          }

          const selectionStart =
            currentState.selectionState.selectionRange?.start ||
            currentState.focusedCell;

          selectRange(selectionStart, {
            columnId: newColumnId,
            rowIndex: newRowIndex,
          });

          const container = dataGridRef.current;
          const targetRow = rowMapRef.current.get(newRowIndex);
          const cellKey = getCellKey(newRowIndex, newColumnId);
          const targetCell = cellMapRef.current.get(cellKey);

          if (
            newRowIndex !== selectionEdge.rowIndex &&
            (direction === "up" || direction === "down")
          ) {
            if (container && targetRow) {
              const containerRect = container.getBoundingClientRect();
              const headerHeight =
                headerRef.current?.getBoundingClientRect().height ?? 0;
              const footerHeight =
                footerRef.current?.getBoundingClientRect().height ?? 0;

              const viewportTop =
                containerRect.top + headerHeight + VIEWPORT_OFFSET;
              const viewportBottom =
                containerRect.bottom - footerHeight - VIEWPORT_OFFSET;

              const rowRect = targetRow.getBoundingClientRect();
              const isFullyVisible =
                rowRect.top >= viewportTop && rowRect.bottom <= viewportBottom;

              if (!isFullyVisible) {
                const scrollNeeded =
                  direction === "down"
                    ? rowRect.bottom - viewportBottom
                    : viewportTop - rowRect.top;

                if (direction === "down") {
                  container.scrollTop += scrollNeeded;
                } else {
                  container.scrollTop -= scrollNeeded;
                }

                restoreFocus(container);
              }
            } else {
              const rowVirtualizer = rowVirtualizerRef.current;
              if (rowVirtualizer) {
                const align = direction === "up" ? "start" : "end";
                rowVirtualizer.scrollToIndex(newRowIndex, { align });

                restoreFocus(container);
              }
            }
          }

          if (
            newColumnId !== selectionEdge.columnId &&
            (direction === "left" ||
              direction === "right" ||
              direction === "home" ||
              direction === "end")
          ) {
            if (container && targetCell) {
              scrollCellIntoView({
                container,
                direction,
                tableRef,
                targetCell,
                viewportOffset: VIEWPORT_OFFSET,
              });
            }
          }
        } else {
          if (currentState.selectionState.selectedCells.size > 0) {
            onSelectionClear();
          }
          navigateCell(direction);
        }
      }
    },
    [
      store,
      propsRef,
      blurCell,
      navigateCell,
      selectAll,
      onCellsCopy,
      onCellsCut,
      onCellsPaste,
      onDataUpdate,
      onSelectionClear,
      navigableColumnIds,
      selectRange,
      onNavigateToNextMatch,
      onNavigateToPrevMatch,
      onRowsDelete,
      restoreFocus,
      onScrollToRow,
      cellMapRef,
      dataGridRef,
      footerRef,
      headerRef,
      rowMapRef,
      rowVirtualizerRef,
      tableRef,
    ]
  );

  return { navigateCell, onDataGridKeyDown };
}
