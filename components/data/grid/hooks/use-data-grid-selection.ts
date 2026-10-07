import type { RowData, useTable } from "@tanstack/react-table";
import {
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  useCallback,
  useMemo,
} from "react";

import type { DataGridStore } from "~/components/data/grid/hooks/_store";
import { VIEWPORT_OFFSET } from "~/components/data/grid/hooks/_store";
import type { CellPosition } from "~/components/data/grid/types";
import {
  getCellKey,
  parseCellKey,
  scrollCellIntoView,
} from "~/components/data/grid/utils";
import type { DataGridFeatures } from "~/components/data/shared/features";

import { useLazyRef } from "~/hooks/use-lazy-ref";

interface UseDataGridSelectionParams<TData extends RowData> {
  cellMapRef: RefObject<Map<string, HTMLDivElement>>;
  columnIds: string[];
  dataGridRef: RefObject<HTMLDivElement | null>;
  focusCell: (rowIndex: number, columnId: string) => void;
  onCellEditingStart: (rowIndex: number, columnId: string) => void;
  propsRef: RefObject<{
    data: readonly TData[];
    enableSingleCellSelection?: boolean;
  }>;
  selectedCells: Set<string>;
  store: DataGridStore;
  tableRef: RefObject<ReturnType<
    typeof useTable<DataGridFeatures, TData>
  > | null>;
}

export function useDataGridSelection<TData extends RowData>({
  cellMapRef,
  columnIds,
  dataGridRef,
  focusCell,
  onCellEditingStart,
  propsRef,
  selectedCells,
  store,
  tableRef,
}: UseDataGridSelectionParams<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const prevCellSelectionMapRef = useLazyRef(
    () => new Map<number, Set<string>>()
  );

  // Memoize per-row selection sets to prevent unnecessary row re-renders
  // Each row gets a stable Set reference that only changes when its cells' selection changes
  const cellSelectionMap = useMemo(() => {
    if (selectedCells.size === 0) {
      prevCellSelectionMapRef.current.clear();
      return null;
    }

    const newRowCells = new Map<number, Set<string>>();
    for (const cellKey of selectedCells) {
      const { rowIndex } = parseCellKey(cellKey);
      let rowSet = newRowCells.get(rowIndex);
      if (!rowSet) {
        rowSet = new Set<string>();
        newRowCells.set(rowIndex, rowSet);
      }
      rowSet.add(cellKey);
    }

    const stableMap = new Map<number, Set<string>>();
    for (const [rowIndex, newSet] of newRowCells) {
      const prevSet = prevCellSelectionMapRef.current.get(rowIndex);
      let isEqual = false;
      if (prevSet && prevSet.size === newSet.size) {
        isEqual = true;
        for (const k of newSet) {
          if (!prevSet.has(k)) {
            isEqual = false;
            break;
          }
        }
      }
      if (isEqual && prevSet) {
        stableMap.set(rowIndex, prevSet);
      } else {
        stableMap.set(rowIndex, newSet);
      }
    }

    prevCellSelectionMapRef.current = stableMap;
    return stableMap;
  }, [selectedCells, prevCellSelectionMapRef]);

  const isCellSelected = useCallback(
    (rowIndex: number, columnId: string) => {
      const currentSelectionState = store.getState().selectionState;
      return currentSelectionState.selectedCells.has(
        getCellKey(rowIndex, columnId)
      );
    },
    [store]
  );

  const onSelectionClear = useCallback(() => {
    store.batch(() => {
      store.setState("selectionState", {
        isSelecting: false,
        selectedCells: new Set(),
        selectionRange: null,
      });
      store.setState("rowSelection", {});
    });
  }, [store]);

  const selectAll = useCallback(() => {
    const allCells = new Set<string>();
    const currentTable = tableRef.current;
    const rows = currentTable?.getRowModel().rows ?? [];
    const rowCount = rows.length;

    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      for (const columnId of columnIds) {
        allCells.add(getCellKey(rowIndex, columnId));
      }
    }

    const firstColumnId = columnIds[0];
    const lastColumnId = columnIds.at(-1);

    store.setState("selectionState", {
      isSelecting: false,
      selectedCells: allCells,
      selectionRange:
        columnIds.length > 0 && rowCount > 0 && firstColumnId && lastColumnId
          ? {
              end: { columnId: lastColumnId, rowIndex: rowCount - 1 },
              start: { columnId: firstColumnId, rowIndex: 0 },
            }
          : null,
    });
  }, [columnIds, store, tableRef]);

  const selectColumn = useCallback(
    (columnId: string) => {
      const currentTable = tableRef.current;
      const rows = currentTable?.getRowModel().rows ?? [];
      const rowCount = rows.length;

      if (rowCount === 0) return;

      const selectedCellsSet = new Set<string>();

      for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
        selectedCellsSet.add(getCellKey(rowIndex, columnId));
      }

      store.setState("selectionState", {
        isSelecting: false,
        selectedCells: selectedCellsSet,
        selectionRange: {
          end: { columnId, rowIndex: rowCount - 1 },
          start: { columnId, rowIndex: 0 },
        },
      });
    },
    [store, tableRef]
  );

  const selectRange = useCallback(
    (start: CellPosition, end: CellPosition, isSelecting = false) => {
      const startColIndex = columnIds.indexOf(start.columnId);
      const endColIndex = columnIds.indexOf(end.columnId);

      const minRow = Math.min(start.rowIndex, end.rowIndex);
      const maxRow = Math.max(start.rowIndex, end.rowIndex);
      const minCol = Math.min(startColIndex, endColIndex);
      const maxCol = Math.max(startColIndex, endColIndex);

      const selectedCellsSet = new Set<string>();

      for (let rowIndex = minRow; rowIndex <= maxRow; rowIndex++) {
        for (let colIndex = minCol; colIndex <= maxCol; colIndex++) {
          const columnId = columnIds[colIndex];
          if (columnId) {
            selectedCellsSet.add(getCellKey(rowIndex, columnId));
          }
        }
      }

      store.setState("selectionState", {
        isSelecting,
        selectedCells: selectedCellsSet,
        selectionRange: { end, start },
      });
    },
    [columnIds, store]
  );

  const onCellClick = useCallback(
    (rowIndex: number, columnId: string, event?: ReactMouseEvent) => {
      if (event?.button === 2) {
        return;
      }

      const currentState = store.getState();
      const currentFocused = currentState.focusedCell;

      function scrollToCell() {
        requestAnimationFrame(() => {
          const container = dataGridRef.current;
          const cellKey = getCellKey(rowIndex, columnId);
          const targetCell = cellMapRef.current.get(cellKey);

          if (container && targetCell) {
            scrollCellIntoView({
              container,
              tableRef,
              targetCell,
              viewportOffset: VIEWPORT_OFFSET,
            });
          }
        });
      }

      if (event) {
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          const cellKey = getCellKey(rowIndex, columnId);
          const newSelectedCells = new Set(
            currentState.selectionState.selectedCells
          );

          if (newSelectedCells.has(cellKey)) {
            newSelectedCells.delete(cellKey);
          } else {
            newSelectedCells.add(cellKey);
          }

          store.setState("selectionState", {
            isSelecting: false,
            selectedCells: newSelectedCells,
            selectionRange: null,
          });
          focusCell(rowIndex, columnId);
          scrollToCell();
          return;
        }

        if (event.shiftKey && currentState.focusedCell) {
          event.preventDefault();
          selectRange(currentState.focusedCell, { columnId, rowIndex });
          scrollToCell();
          return;
        }
      }

      const hasSelectedCells =
        currentState.selectionState.selectedCells.size > 0;
      const hasSelectedRows = Object.keys(currentState.rowSelection).length > 0;

      if (hasSelectedCells && !currentState.selectionState.isSelecting) {
        const cellKey = getCellKey(rowIndex, columnId);
        const isClickingSelectedCell =
          currentState.selectionState.selectedCells.has(cellKey);

        if (isClickingSelectedCell) {
          focusCell(rowIndex, columnId);
          scrollToCell();
          return;
        }
        onSelectionClear();
      } else if (hasSelectedRows && columnId !== "select") {
        onSelectionClear();
      }

      if (
        currentFocused?.rowIndex === rowIndex &&
        currentFocused?.columnId === columnId
      ) {
        onCellEditingStart(rowIndex, columnId);
      } else {
        focusCell(rowIndex, columnId);
        scrollToCell();
      }
    },
    [
      store,
      focusCell,
      onCellEditingStart,
      selectRange,
      onSelectionClear,
      cellMapRef,
      dataGridRef,
      tableRef,
    ]
  );

  const onCellDoubleClick = useCallback(
    (rowIndex: number, columnId: string, event?: ReactMouseEvent) => {
      if (event?.defaultPrevented) return;

      onCellEditingStart(rowIndex, columnId);
    },
    [onCellEditingStart]
  );

  const onCellMouseDown = useCallback(
    (rowIndex: number, columnId: string, event: ReactMouseEvent) => {
      if (event.button === 2) {
        return;
      }

      event.preventDefault();

      if (!(event.ctrlKey || event.metaKey || event.shiftKey)) {
        const cellKey = getCellKey(rowIndex, columnId);
        store.batch(() => {
          store.setState("selectionState", {
            isSelecting: true,
            selectedCells: propsRef.current.enableSingleCellSelection
              ? new Set([cellKey])
              : new Set(),
            selectionRange: {
              end: { columnId, rowIndex },
              start: { columnId, rowIndex },
            },
          });
          store.setState("rowSelection", {});
        });
      }
    },
    [store, propsRef]
  );

  const onCellMouseEnter = useCallback(
    (rowIndex: number, columnId: string) => {
      const currentState = store.getState();
      if (
        currentState.selectionState.isSelecting &&
        currentState.selectionState.selectionRange
      ) {
        const start = currentState.selectionState.selectionRange.start;
        const end = { columnId, rowIndex };

        if (
          currentState.focusedCell?.rowIndex !== start.rowIndex ||
          currentState.focusedCell?.columnId !== start.columnId
        ) {
          focusCell(start.rowIndex, start.columnId);
        }

        selectRange(start, end, true);
      }
    },
    [store, selectRange, focusCell]
  );

  const onCellMouseUp = useCallback(() => {
    const currentState = store.getState();
    store.setState("selectionState", {
      ...currentState.selectionState,
      isSelecting: false,
    });
  }, [store]);

  const onCellContextMenu = useCallback(
    (rowIndex: number, columnId: string, event: ReactMouseEvent) => {
      event.preventDefault();
      event.stopPropagation();

      const currentState = store.getState();
      const cellKey = getCellKey(rowIndex, columnId);
      const isTargetCellSelected =
        currentState.selectionState.selectedCells.has(cellKey);

      if (!isTargetCellSelected) {
        store.batch(() => {
          store.setState("selectionState", {
            isSelecting: false,
            selectedCells: new Set([cellKey]),
            selectionRange: {
              end: { columnId, rowIndex },
              start: { columnId, rowIndex },
            },
          });
          store.setState("focusedCell", { columnId, rowIndex });
        });
      }

      store.setState("contextMenu", {
        open: true,
        x: event.clientX,
        y: event.clientY,
      });
    },
    [store]
  );

  const onContextMenuOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        const currentMenu = store.getState().contextMenu;
        store.setState("contextMenu", {
          open: false,
          x: currentMenu.x,
          y: currentMenu.y,
        });
      }
    },
    [store]
  );

  return {
    cellSelectionMap,
    isCellSelected,
    onCellClick,
    onCellContextMenu,
    onCellDoubleClick,
    onCellMouseDown,
    onCellMouseEnter,
    onCellMouseUp,
    onContextMenuOpenChange,
    onSelectionClear,
    selectAll,
    selectColumn,
    selectRange,
  };
}
