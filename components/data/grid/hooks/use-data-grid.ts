import { useHotkey } from "@tanstack/react-hotkeys";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type ExtractTableMeta,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type TableOptions,
  type TableState,
  type Updater,
  useTable,
} from "@tanstack/react-table";
import { useVirtualizer, type Virtualizer } from "@tanstack/react-virtual";
import { parseAsStringEnum, useQueryState } from "nuqs";
import {
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import type {
  DataGridState,
  DataGridStore,
} from "~/components/data/grid/hooks/_store";
import {
  DEFAULT_ROW_HEIGHT,
  MAX_COLUMN_SIZE,
  MIN_COLUMN_SIZE,
  NON_NAVIGABLE_COLUMN_IDS,
  OVERSCAN,
  SCROLL_SYNC_RETRY_COUNT,
  useStore,
  VIEWPORT_OFFSET,
} from "~/components/data/grid/hooks/_store";
import { useDataGridClipboard } from "~/components/data/grid/hooks/use-data-grid-clipboard";
import { useDataGridKeyboard } from "~/components/data/grid/hooks/use-data-grid-keyboard";
import { useDataGridSearch } from "~/components/data/grid/hooks/use-data-grid-search";
import { useDataGridSelection } from "~/components/data/grid/hooks/use-data-grid-selection";
import { DATA_GRID_HOTKEYS } from "~/components/data/grid/hotkey-registry";
import type {
  CellPosition,
  CellUpdate,
  FileCellData,
  NavigationDirection,
  RowHeightValue,
  SearchState,
} from "~/components/data/grid/types";
import {
  getCellKey,
  getRowHeightValue,
  isInPopover,
} from "~/components/data/grid/utils";
import {
  type DataGridFeatures,
  dataGridFeatures,
} from "~/components/data/shared/features";
import { applyAdvancedFilters } from "~/components/data/shared/in-memory";
import { getFiltersStateParser } from "~/components/data/shared/parsers";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

export interface UseDataGridProps<TData extends RowData>
  extends Omit<
    TableOptions<DataGridFeatures, TData>,
    "pageCount" | "features"
  > {
  autoFocus?: boolean | Partial<CellPosition>;
  enableColumnSelection?: boolean;
  enablePaste?: boolean;
  enableSearch?: boolean;
  enableSingleCellSelection?: boolean;
  onDataChange?: (data: TData[]) => void;
  onFilesDelete?: (params: {
    fileIds: string[];
    rowIndex: number;
    columnId: string;
  }) => void | Promise<void>;
  onFilesUpload?: (params: {
    files: File[];
    rowIndex: number;
    columnId: string;
  }) => Promise<FileCellData[]>;
  /** Mutually exclusive with `onDataChange` for paste commits — define one. */
  onPaste?: (updates: CellUpdate[]) => void | Promise<void>;
  onRowAdd?: (
    event?: ReactMouseEvent<HTMLElement>
  ) => Partial<CellPosition> | Promise<Partial<CellPosition> | null> | null;
  onRowHeightChange?: (rowHeight: RowHeightValue) => void;
  onRowsAdd?: (count: number) => void | Promise<void>;
  onRowsDelete?: (rows: TData[], rowIndices: number[]) => void | Promise<void>;
  overscan?: number;
  /** Per-key URL param overrides; takes precedence over `queryKeysPrefix`. */
  queryKeys?: Partial<{ filters: string; joinOperator: string; sort: string }>;
  /**
   * Prefix prepended (with `_`) to default URL query keys, so multiple
   * data-grids / data-tables can coexist on the same page without
   * clobbering each other's `?filters=`, `?joinOperator=`, `?sort=`.
   */
  queryKeysPrefix?: string;
  readOnly?: boolean;
  rowHeight?: RowHeightValue;
}

export function useDataGrid<TData extends RowData>({
  data,
  columns,
  rowHeight: rowHeightProp = DEFAULT_ROW_HEIGHT,
  overscan = OVERSCAN,
  initialState,
  queryKeys,
  queryKeysPrefix,
  ...props
}: UseDataGridProps<TData>) {
  // TanStack Virtual 3.14.9 is not React Compiler safe: its fix is the opt-in `directDomUpdates` option, which this version does not ship. TanStack Table no longer needs a carve-out (TanStack/table#5567 fixed in v9). See: https://github.com/TanStack/virtual/issues/736
  "use no memo";

  // URL-driven filter state (mirrors data-table-filter-list).
  // Pre-filtering via applyAdvancedFilters runs before useTable
  // so TanStack table sees only the filtered rows.
  const filterableColumnIds = useMemo(
    () =>
      columns
        .map((column) => column.id)
        .filter((id): id is string => typeof id === "string"),
    [columns]
  );
  const prefixedKey = useCallback(
    (key: string) => (queryKeysPrefix ? `${queryKeysPrefix}_${key}` : key),
    [queryKeysPrefix]
  );
  const filtersKey = queryKeys?.filters ?? prefixedKey("filters");
  const joinOperatorKey =
    queryKeys?.joinOperator ?? prefixedKey("joinOperator");
  const sortKey = queryKeys?.sort ?? prefixedKey("sort");
  const [filters] = useQueryState(
    filtersKey,
    getFiltersStateParser<TData>(filterableColumnIds)
      .withDefault([])
      .withOptions({ clearOnDefault: true, shallow: true })
  );
  const [joinOperator] = useQueryState(
    joinOperatorKey,
    parseAsStringEnum(["and", "or"]).withDefault("and").withOptions({
      clearOnDefault: true,
      shallow: true,
    })
  );
  const filteredData = useMemo(
    () => applyAdvancedFilters(data, filters, joinOperator),
    [data, filters, joinOperator]
  );
  const dataGridRef = useRef<HTMLDivElement>(null);
  const tableRef =
    useRef<ReturnType<typeof useTable<DataGridFeatures, TData>>>(null);
  const rowVirtualizerRef = useRef<Virtualizer<HTMLDivElement, Element>>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const rowMapRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const cellMapRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const footerRef = useRef<HTMLDivElement>(null);
  const focusGuardRef = useRef(false);
  const focusGuardTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const propsRef = useAsRef({
    ...props,
    columns,
    data,
    initialState,
  });

  const listenersRef = useLazyRef(() => new Set<() => void>());

  const stateRef = useLazyRef<DataGridState>(() => ({
    columnFilters: initialState?.columnFilters ?? [],
    contextMenu: {
      open: false,
      x: 0,
      y: 0,
    },
    cutCells: new Set(),
    editingCell: null,
    focusedCell: null,
    lastClickedRowId: null,
    matchIndex: -1,
    pasteDialog: {
      clipboardText: "",
      open: false,
      rowsNeeded: 0,
    },
    rowHeight: rowHeightProp,
    rowSelection: initialState?.rowSelection ?? {},
    searchMatches: [],
    searchOpen: false,
    searchQuery: "",
    selectionState: {
      isSelecting: false,
      selectedCells: new Set(),
      selectionRange: null,
    },
    sorting: initialState?.sorting ?? [],
  }));

  const store = useMemo<DataGridStore>(() => {
    let isBatching = false;
    let pendingNotification = false;

    return {
      batch: (fn) => {
        if (isBatching) {
          fn();
          return;
        }

        isBatching = true;
        const wasPending = pendingNotification;
        pendingNotification = false;

        try {
          fn();
        } finally {
          isBatching = false;
          if (pendingNotification || wasPending) {
            pendingNotification = false;
            store.notify();
          }
        }
      },
      getState: () => stateRef.current,
      notify: () => {
        for (const listener of listenersRef.current) {
          listener();
        }
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;
        stateRef.current[key] = value;

        if (isBatching) {
          pendingNotification = true;
        } else if (!pendingNotification) {
          pendingNotification = true;
          queueMicrotask(() => {
            pendingNotification = false;
            store.notify();
          });
        }
      },
      subscribe: (callback) => {
        listenersRef.current.add(callback);
        return () => listenersRef.current.delete(callback);
      },
    };
  }, [listenersRef, stateRef]);

  const focusedCell = useStore(store, (state) => state.focusedCell);
  const editingCell = useStore(store, (state) => state.editingCell);
  const selectionState = useStore(store, (state) => state.selectionState);
  const sorting = useStore(store, (state) => state.sorting);
  const columnFilters = useStore(store, (state) => state.columnFilters);
  const rowSelection = useStore(store, (state) => state.rowSelection);
  const rowHeight = useStore(store, (state) => state.rowHeight);
  const contextMenu = useStore(store, (state) => state.contextMenu);
  const pasteDialog = useStore(store, (state) => state.pasteDialog);

  const rowHeightValue = getRowHeightValue(rowHeight);

  const visualRowIndexCacheRef = useRef<{
    rows: Row<DataGridFeatures, TData>[] | null;
    map: Map<string, number>;
  } | null>(null);

  // Pre-compute visual row index map for O(1) lookups (used by select column)
  // Cache is invalidated when row model identity changes (sorting/filtering)
  const getRowNumber = useCallback((rowId: string): number | undefined => {
    const rows = tableRef.current?.getRowModel().rows;
    if (!rows) return;

    if (visualRowIndexCacheRef.current?.rows !== rows) {
      const map = new Map<string, number>();
      for (const [i, row] of rows.entries()) {
        map.set(row.id, i + 1);
      }
      visualRowIndexCacheRef.current = { map, rows };
    }

    return visualRowIndexCacheRef.current.map.get(rowId);
  }, []);

  const columnIds = useMemo(
    () =>
      columns
        .map((c) => {
          if (c.id) return c.id;
          if ("accessorKey" in c) return c.accessorKey as string;
        })
        .filter((id): id is string => Boolean(id)),
    [columns]
  );

  const navigableColumnIds = useMemo(
    () => columnIds.filter((c) => !NON_NAVIGABLE_COLUMN_IDS.has(c)),
    [columnIds]
  );

  const onDataUpdate = useCallback(
    (updates: CellUpdate | CellUpdate[]) => {
      if (propsRef.current.readOnly) return;

      const updateArray = Array.isArray(updates) ? updates : [updates];

      if (updateArray.length === 0) return;

      const currentTable = tableRef.current;
      const currentData = propsRef.current.data;
      const rows = currentTable?.getRowModel().rows;

      const rowUpdatesMap = new Map<number, Omit<CellUpdate, "rowIndex">[]>();

      // Pre-index currentData by row identity for O(1) lookups inside the
      // update loop (was O(n) per update via indexOf). Preserve indexOf
      // semantics: keep FIRST occurrence on duplicate references.
      let originalIndexByRow: Map<TData, number> | null = null;
      if (rows && currentTable) {
        originalIndexByRow = new Map<TData, number>();
        for (let i = 0; i < currentData.length; i++) {
          const item = currentData[i] as TData;
          if (!originalIndexByRow.has(item)) {
            originalIndexByRow.set(item, i);
          }
        }
      }

      for (const update of updateArray) {
        if (rows && currentTable && originalIndexByRow) {
          const row = rows[update.rowIndex];
          if (!row) continue;

          const originalData = row.original;
          const originalRowIndex = originalIndexByRow.get(originalData) ?? -1;

          const targetIndex =
            originalRowIndex === -1 ? update.rowIndex : originalRowIndex;

          const existingUpdates = rowUpdatesMap.get(targetIndex) ?? [];
          existingUpdates.push({
            columnId: update.columnId,
            value: update.value,
          });
          rowUpdatesMap.set(targetIndex, existingUpdates);
        } else {
          const existingUpdates = rowUpdatesMap.get(update.rowIndex) ?? [];
          existingUpdates.push({
            columnId: update.columnId,
            value: update.value,
          });
          rowUpdatesMap.set(update.rowIndex, existingUpdates);
        }
      }

      const newData: TData[] = new Array(currentData.length);

      for (let i = 0; i < currentData.length; i++) {
        const updates = rowUpdatesMap.get(i);
        const existingRow = currentData[i];

        // Sparse source array — keep the hole so row indices stay aligned with the originals.
        if (!existingRow) {
          continue;
        }

        if (updates) {
          const updatedRow = { ...existingRow } as Record<string, unknown>;
          for (const { columnId, value } of updates) {
            updatedRow[columnId] = value;
          }
          newData[i] = updatedRow as TData;
        } else {
          newData[i] = existingRow;
        }
      }

      propsRef.current.onDataChange?.(newData);
    },
    [propsRef]
  );

  const restoreFocus = useCallback((element: HTMLDivElement | null) => {
    if (element && document.activeElement !== element) {
      requestAnimationFrame(() => {
        element.focus();
      });
    }
  }, []);

  // Release focus guard after delay to allow async data re-renders to settle.
  // 300ms accounts for db sync and virtualized cell mounting.
  const releaseFocusGuard = useCallback((immediate = false) => {
    if (focusGuardTimeoutRef.current) {
      clearTimeout(focusGuardTimeoutRef.current);
      focusGuardTimeoutRef.current = null;
    }

    if (immediate) {
      focusGuardRef.current = false;
      return;
    }

    focusGuardTimeoutRef.current = setTimeout(() => {
      focusGuardRef.current = false;
      focusGuardTimeoutRef.current = null;
    }, 300);
  }, []);

  useEffect(
    () => () => {
      if (focusGuardTimeoutRef.current) {
        clearTimeout(focusGuardTimeoutRef.current);
      }
    },
    []
  );

  const focusCellWrapper = useCallback(
    (rowIndex: number, columnId: string) => {
      focusGuardRef.current = true;

      requestAnimationFrame(() => {
        const cellKey = getCellKey(rowIndex, columnId);
        const cellWrapperElement = cellMapRef.current.get(cellKey);

        if (!cellWrapperElement) {
          const container = dataGridRef.current;
          if (container) {
            container.focus();
          }
          releaseFocusGuard();
          return;
        }

        cellWrapperElement.focus();
        releaseFocusGuard();
      });
    },
    [releaseFocusGuard]
  );

  const focusCell = useCallback(
    (rowIndex: number, columnId: string) => {
      store.batch(() => {
        store.setState("focusedCell", { columnId, rowIndex });
        store.setState("editingCell", null);
      });

      const currentState = store.getState();

      if (currentState.searchOpen) return;

      focusCellWrapper(rowIndex, columnId);
    },
    [store, focusCellWrapper]
  );

  const blurCell = useCallback(() => {
    const currentState = store.getState();
    if (
      currentState.editingCell &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }

    store.batch(() => {
      store.setState("focusedCell", null);
      store.setState("editingCell", null);
    });
  }, [store]);

  const onCellEditingStart = useCallback(
    (rowIndex: number, columnId: string) => {
      if (propsRef.current.readOnly) return;

      store.batch(() => {
        store.setState("focusedCell", { columnId, rowIndex });
        store.setState("editingCell", { columnId, rowIndex });
      });
    },
    [store, propsRef]
  );

  // Compose sub-hooks. selection must come before clipboard/keyboard so they
  // can consume `selectRange`/`onSelectionClear`.
  const selection = useDataGridSelection<TData>({
    cellMapRef,
    columnIds,
    dataGridRef,
    focusCell,
    onCellEditingStart,
    propsRef,
    selectedCells: selectionState.selectedCells,
    store,
    tableRef,
  });

  const {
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
  } = selection;

  const clipboard = useDataGridClipboard<TData>({
    dataGridRef,
    navigableColumnIds,
    onDataUpdate,
    propsRef,
    restoreFocus,
    selectRange,
    store,
    tableRef,
  });

  const { onCellsCopy, onCellsCut, onCellsPaste, onPasteDialogOpenChange } =
    clipboard;

  const search = useDataGridSearch<TData>({
    columnIds,
    dataGridRef,
    focusCell,
    rowVirtualizerRef,
    store,
    tableRef,
  });

  const {
    activeSearchMatch,
    isActiveSearchMatch,
    isSearchMatch,
    matchIndex,
    onNavigateToNextMatch,
    onNavigateToPrevMatch,
    onSearch,
    onSearchOpenChange,
    onSearchQueryChange,
    searchMatches,
    searchMatchesByRow,
    searchOpen,
    searchQuery,
  } = search;

  const onRowsDelete = useCallback(
    async (rowIndices: number[]) => {
      if (
        propsRef.current.readOnly ||
        !propsRef.current.onRowsDelete ||
        rowIndices.length === 0
      )
        return;

      const currentTable = tableRef.current;
      const rows = currentTable?.getRowModel().rows;

      if (!rows || rows.length === 0) return;

      const currentState = store.getState();
      const currentFocusedColumn =
        currentState.focusedCell?.columnId ?? navigableColumnIds[0];

      const minDeletedRowIndex = Math.min(...rowIndices);

      const rowsToDelete: TData[] = [];
      for (const rowIndex of rowIndices) {
        const row = rows[rowIndex];
        if (row) {
          rowsToDelete.push(row.original);
        }
      }

      await propsRef.current.onRowsDelete(rowsToDelete, rowIndices);

      store.batch(() => {
        store.setState("selectionState", {
          isSelecting: false,
          selectedCells: new Set(),
          selectionRange: null,
        });
        store.setState("rowSelection", {});
        store.setState("editingCell", null);
      });

      requestAnimationFrame(() => {
        const currentTable = tableRef.current;
        const currentRows = currentTable?.getRowModel().rows ?? [];
        const newRowCount = currentRows.length ?? propsRef.current.data.length;

        if (newRowCount > 0 && currentFocusedColumn) {
          const targetRowIndex = Math.min(minDeletedRowIndex, newRowCount - 1);
          focusCell(targetRowIndex, currentFocusedColumn);
        }
      });
    },
    [propsRef, store, navigableColumnIds, focusCell]
  );

  const onScrollToRow = useCallback(
    async (opts: Partial<CellPosition>) => {
      const rowIndex = opts?.rowIndex ?? 0;
      const columnId = opts?.columnId;

      focusGuardRef.current = true;

      const targetColumnId = columnId ?? navigableColumnIds[0];

      if (!targetColumnId) {
        releaseFocusGuard(true);
        return;
      }

      async function onScrollAndFocus(retryCount: number) {
        if (!targetColumnId) return;
        const currentRowCount = propsRef.current.data.length;

        // If the requested row doesn't exist yet, wait for data to update
        if (rowIndex >= currentRowCount && retryCount > 0) {
          await new Promise((resolve) => setTimeout(resolve, 50));
          await onScrollAndFocus(retryCount - 1);
          return;
        }

        const safeRowIndex = Math.min(
          rowIndex,
          Math.max(0, currentRowCount - 1)
        );

        const isBottomHalf = safeRowIndex > currentRowCount / 2;
        rowVirtualizerRef.current?.scrollToIndex(safeRowIndex, {
          align: isBottomHalf ? "end" : "start",
        });

        await new Promise((resolve) => requestAnimationFrame(resolve));

        // Adjust scroll position to account for sticky header/footer
        const container = dataGridRef.current;
        const targetRow = rowMapRef.current.get(safeRowIndex);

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
            if (rowRect.top < viewportTop) {
              // Row is partially hidden by header - scroll up
              container.scrollTop -= viewportTop - rowRect.top;
            } else if (rowRect.bottom > viewportBottom) {
              // Row is partially hidden by footer - scroll down
              container.scrollTop += rowRect.bottom - viewportBottom;
            }
          }
        }

        store.batch(() => {
          store.setState("focusedCell", {
            columnId: targetColumnId,
            rowIndex: safeRowIndex,
          });
          store.setState("editingCell", null);
        });

        const cellKey = getCellKey(safeRowIndex, targetColumnId);
        const cellElement = cellMapRef.current.get(cellKey);

        if (cellElement) {
          cellElement.focus();
          releaseFocusGuard();
        } else if (retryCount > 0) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
          await onScrollAndFocus(retryCount - 1);
        } else {
          dataGridRef.current?.focus();
          releaseFocusGuard();
        }
      }

      await onScrollAndFocus(SCROLL_SYNC_RETRY_COUNT);
    },
    [propsRef, store, releaseFocusGuard, navigableColumnIds]
  );

  const onRowAdd = useCallback(
    async (event?: ReactMouseEvent<HTMLElement>) => {
      if (propsRef.current.readOnly || !propsRef.current.onRowAdd) return;

      const initialRowCount = propsRef.current.data.length;

      let result: Partial<CellPosition> | null;
      try {
        result = await propsRef.current.onRowAdd(event);
      } catch {
        // Callback threw an error, don't proceed with scroll/focus
        return;
      }

      if (result === null || event?.defaultPrevented) return;

      onSelectionClear();

      // Trust the returned rowIndex from the callback
      // onScrollToRow will handle retries if the row isn't rendered yet
      const targetRowIndex = result.rowIndex ?? initialRowCount;
      const targetColumnId = result.columnId;

      onScrollToRow({
        columnId: targetColumnId,
        rowIndex: targetRowIndex,
      });
    },
    [propsRef, onScrollToRow, onSelectionClear]
  );

  const onSortingChange = useCallback(
    (updater: Updater<SortingState>) => {
      const currentState = store.getState();
      const newSorting =
        typeof updater === "function" ? updater(currentState.sorting) : updater;
      store.setState("sorting", newSorting);

      propsRef.current.onSortingChange?.(newSorting);
    },
    [store, propsRef]
  );

  const onColumnFiltersChange = useCallback(
    (updater: Updater<ColumnFiltersState>) => {
      const currentState = store.getState();
      const newColumnFilters =
        typeof updater === "function"
          ? updater(currentState.columnFilters)
          : updater;
      store.setState("columnFilters", newColumnFilters);

      propsRef.current.onColumnFiltersChange?.(newColumnFilters);
    },
    [store, propsRef]
  );

  const onRowSelectionChange = useCallback(
    (updater: Updater<RowSelectionState>) => {
      const currentState = store.getState();
      const newRowSelection =
        typeof updater === "function"
          ? updater(currentState.rowSelection)
          : updater;

      const selectedRows = Object.keys(newRowSelection).filter(
        (key) => newRowSelection[key]
      );

      const selectedCells = new Set<string>();
      const rows = tableRef.current?.getRowModel().rows ?? [];

      // Pre-index rows by id for O(1) lookups (was O(rows × selected) via findIndex).
      // Preserve findIndex semantics: keep FIRST occurrence on duplicate ids.
      const rowIndexById = new Map<string, number>();
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (r && !rowIndexById.has(r.id)) rowIndexById.set(r.id, i);
      }

      for (const rowId of selectedRows) {
        const rowIndex = rowIndexById.get(rowId);
        if (rowIndex === undefined) continue;

        for (const columnId of columnIds) {
          selectedCells.add(getCellKey(rowIndex, columnId));
        }
      }

      store.batch(() => {
        store.setState("rowSelection", newRowSelection);
        store.setState("selectionState", {
          isSelecting: false,
          selectedCells,
          selectionRange: null,
        });
        store.setState("focusedCell", null);
        store.setState("editingCell", null);
      });

      propsRef.current.onRowSelectionChange?.(updater);
    },
    [store, columnIds, propsRef]
  );

  const onRowSelect = useCallback(
    (rowId: string, selected: boolean, shiftKey: boolean) => {
      const currentState = store.getState();
      const rows = tableRef.current?.getRowModel().rows ?? [];

      // Pre-index rows by id for O(1) lookups (avoids 2× findIndex on shift-click path).
      const rowIndexById = new Map<string, number>();
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (r) rowIndexById.set(r.id, i);
      }

      const currentRowIndex = rowIndexById.get(rowId) ?? -1;
      if (currentRowIndex === -1) return;

      // v9's RowSelectionState is `Record<string, true>` — a row is deselected by deleting its key, not by storing `false`. Writing `false` would leave the row selected.
      const withRowSelected = (
        base: RowSelectionState,
        ids: string[],
        isSelected: boolean
      ): RowSelectionState => {
        const next: RowSelectionState = { ...base };
        for (const id of ids) {
          if (isSelected) {
            next[id] = true;
          } else {
            delete next[id];
          }
        }
        return next;
      };

      if (shiftKey && currentState.lastClickedRowId !== null) {
        const lastClickedRowIndex =
          rowIndexById.get(currentState.lastClickedRowId) ?? -1;
        if (lastClickedRowIndex === -1) {
          onRowSelectionChange(
            withRowSelected(currentState.rowSelection, [rowId], selected)
          );
        } else {
          const startIndex = Math.min(lastClickedRowIndex, currentRowIndex);
          const endIndex = Math.max(lastClickedRowIndex, currentRowIndex);

          const rangeIds: string[] = [];
          for (let i = startIndex; i <= endIndex; i++) {
            const row = rows[i];
            if (row) rangeIds.push(row.id);
          }

          onRowSelectionChange(
            withRowSelected(currentState.rowSelection, rangeIds, selected)
          );
        }
      } else {
        onRowSelectionChange(
          withRowSelected(currentState.rowSelection, [rowId], selected)
        );
      }

      store.setState("lastClickedRowId", rowId);
    },
    [store, onRowSelectionChange]
  );

  const onRowHeightChange = useCallback(
    (updater: Updater<RowHeightValue>) => {
      const currentState = store.getState();
      const newRowHeight =
        typeof updater === "function"
          ? updater(currentState.rowHeight)
          : updater;
      store.setState("rowHeight", newRowHeight);
      propsRef.current.onRowHeightChange?.(newRowHeight);
    },
    [store, propsRef]
  );

  const onColumnClick = useCallback(
    (columnId: string) => {
      if (!propsRef.current.enableColumnSelection) {
        onSelectionClear();
        return;
      }

      selectColumn(columnId);
    },
    [propsRef, selectColumn, onSelectionClear]
  );

  const keyboard = useDataGridKeyboard<TData>({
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
  });

  const { navigateCell, onDataGridKeyDown } = keyboard;

  const onCellEditingStop = useCallback(
    (opts?: { moveToNextRow?: boolean; direction?: NavigationDirection }) => {
      const currentState = store.getState();
      const currentEditing = currentState.editingCell;

      store.setState("editingCell", null);

      if (opts?.moveToNextRow && currentEditing) {
        const { rowIndex, columnId } = currentEditing;
        const currentTable = tableRef.current;
        const rows = currentTable?.getRowModel().rows ?? [];
        const rowCount = rows.length;

        const nextRowIndex = rowIndex + 1;
        if (nextRowIndex < rowCount) {
          requestAnimationFrame(() => {
            focusCell(nextRowIndex, columnId);
          });
        }
      } else if (opts?.direction && currentEditing) {
        const { rowIndex, columnId } = currentEditing;
        focusCell(rowIndex, columnId);
        requestAnimationFrame(() => {
          navigateCell(opts.direction ?? "right");
        });
      } else if (currentEditing) {
        const { rowIndex, columnId } = currentEditing;
        focusCellWrapper(rowIndex, columnId);
      }
    },
    [store, focusCell, navigateCell, focusCellWrapper]
  );

  const defaultColumn: Partial<ColumnDef<DataGridFeatures, TData>> = useMemo(
    () => ({
      maxSize: MAX_COLUMN_SIZE,
      // Note: cell is rendered directly in DataGridRow to bypass flexRender's
      // unstable cell.getContext() (see TanStack Table issue #4794)
      minSize: MIN_COLUMN_SIZE,
    }),
    []
  );

  const tableMeta = useMemo<ExtractTableMeta<DataGridFeatures, TData>>(
    () => ({
      ...propsRef.current.meta,
      cellMapRef,
      get contextMenu() {
        return store.getState().contextMenu;
      },
      dataGridRef,
      get editingCell() {
        return store.getState().editingCell;
      },
      get focusedCell() {
        return store.getState().focusedCell;
      },
      getRowNumber,
      isActiveSearchMatch,
      isCellSelected,
      isSearchMatch,
      onCellClick,
      onCellContextMenu,
      onCellDoubleClick,
      onCellEditingStart,
      onCellEditingStop,
      onCellMouseDown,
      onCellMouseEnter,
      onCellMouseUp,
      onCellsCopy,
      onCellsCut,
      onCellsPaste,
      onColumnClick,
      onContextMenuOpenChange,
      onDataUpdate,
      onFilesDelete: propsRef.current.onFilesDelete
        ? propsRef.current.onFilesDelete
        : undefined,
      onFilesUpload: propsRef.current.onFilesUpload
        ? propsRef.current.onFilesUpload
        : undefined,
      onPasteDialogOpenChange,
      onRowHeightChange,
      onRowSelect,
      onRowsDelete: propsRef.current.onRowsDelete ? onRowsDelete : undefined,
      onSelectionClear,
      get pasteDialog() {
        return store.getState().pasteDialog;
      },
      queryKeys: {
        filters: filtersKey,
        joinOperator: joinOperatorKey,
        page: prefixedKey("page"),
        perPage: prefixedKey("perPage"),
        sort: sortKey,
      },
      get readOnly() {
        return propsRef.current.readOnly;
      },
      get rowHeight() {
        return store.getState().rowHeight;
      },
      get searchOpen() {
        return store.getState().searchOpen;
      },
      get selectionState() {
        return store.getState().selectionState;
      },
    }),
    [
      propsRef,
      store,
      isCellSelected,
      isSearchMatch,
      isActiveSearchMatch,
      getRowNumber,
      onRowHeightChange,
      onRowSelect,
      onDataUpdate,
      onRowsDelete,
      onColumnClick,
      onCellClick,
      onCellDoubleClick,
      onCellMouseDown,
      onCellMouseEnter,
      onCellMouseUp,
      onCellContextMenu,
      onCellEditingStart,
      onCellEditingStop,
      onCellsCopy,
      onCellsCut,
      onCellsPaste,
      onSelectionClear,
      onContextMenuOpenChange,
      onPasteDialogOpenChange,
      filtersKey,
      joinOperatorKey,
      sortKey,
      prefixedKey,
    ]
  );

  // Memoize state object to reduce shallow equality checks
  const tableState = useMemo<Partial<TableState<DataGridFeatures>>>(
    () => ({
      ...propsRef.current.state,
      columnFilters,
      rowSelection,
      sorting,
    }),
    [propsRef, sorting, columnFilters, rowSelection]
  );

  const tableOptions = useMemo<TableOptions<DataGridFeatures, TData>>(
    () => ({
      ...propsRef.current,
      columnResizeDirection: "ltr",
      columnResizeMode: "onChange",
      columns,
      data: filteredData,
      defaultColumn,
      features: dataGridFeatures,
      initialState: propsRef.current.initialState,
      meta: tableMeta,
      onColumnFiltersChange,
      onRowSelectionChange,
      onSortingChange,
      state: tableState,
    }),
    [
      propsRef,
      filteredData,
      columns,
      defaultColumn,
      tableState,
      onRowSelectionChange,
      onSortingChange,
      onColumnFiltersChange,
      tableMeta,
    ]
  );

  const table = useTable(tableOptions);

  tableRef.current = table;

  // biome-ignore lint/correctness/useExhaustiveDependencies: columnResizing and columnSizing are used for calculating the column size vars
  const columnSizeVars = useMemo(() => {
    const headers = table.getFlatHeaders();
    const colSizes: { [key: string]: number } = {};
    for (const header of headers) {
      colSizes[`--header-${header.id}-size`] = header.getSize();
      colSizes[`--col-${header.column.id}-size`] = header.column.getSize();
    }
    return colSizes;
  }, [table.state.columnResizing, table.state.columnSizing]);

  const isFirefox = useSyncExternalStore(
    useCallback(() => () => {}, []),
    useCallback(() => {
      if (typeof window === "undefined" || typeof navigator === "undefined") {
        return false;
      }
      return navigator.userAgent.indexOf("Firefox") !== -1;
    }, []),
    useCallback(() => false, [])
  );

  const adjustLayout = useMemo(() => {
    const columnPinning = table.state.columnPinning;
    return (
      isFirefox &&
      ((columnPinning.start?.length ?? 0) > 0 ||
        (columnPinning.end?.length ?? 0) > 0)
    );
  }, [isFirefox, table.state.columnPinning]);

  const rowVirtualizer = useVirtualizer({
    count: table.getRowModel().rows.length,
    estimateSize: () => rowHeightValue,
    getScrollElement: () => dataGridRef.current,
    measureElement: isFirefox
      ? undefined
      : (element) => element?.getBoundingClientRect().height,
    overscan,
  });

  rowVirtualizerRef.current = rowVirtualizer;

  const searchState = useMemo<SearchState | undefined>(() => {
    if (!propsRef.current.enableSearch) return;

    return {
      matchIndex,
      onNavigateToNextMatch,
      onNavigateToPrevMatch,
      onSearch,
      onSearchOpenChange,
      onSearchQueryChange,
      searchMatches,
      searchOpen,
      searchQuery,
    };
  }, [
    propsRef,
    searchMatches,
    matchIndex,
    searchOpen,
    onSearchOpenChange,
    searchQuery,
    onSearchQueryChange,
    onSearch,
    onNavigateToNextMatch,
    onNavigateToPrevMatch,
  ]);

  useEffect(() => {
    const dataGridElement = dataGridRef.current;
    if (!dataGridElement) return;

    dataGridElement.addEventListener("keydown", onDataGridKeyDown);
    return () => {
      dataGridElement.removeEventListener("keydown", onDataGridKeyDown);
    };
  }, [onDataGridKeyDown]);

  useHotkey(
    DATA_GRID_HOTKEYS.search,
    (event) => {
      const dataGridElement = dataGridRef.current;
      if (!dataGridElement) return;
      if (!propsRef.current.enableSearch) return;

      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const isInInput =
        target.tagName === "INPUT" || target.tagName === "TEXTAREA";
      const isInDataGrid = dataGridElement.contains(target);
      const isInSearchInput = target.closest('[role="search"]') !== null;

      if (!(isInDataGrid || isInSearchInput || !isInInput)) return;

      event.preventDefault();
      event.stopPropagation();

      const nextSearchOpen = !store.getState().searchOpen;
      onSearchOpenChange(nextSearchOpen);

      if (nextSearchOpen && !isInDataGrid && !isInSearchInput) {
        requestAnimationFrame(() => {
          dataGridElement.focus();
        });
      }
    },
    { ignoreInputs: false }
  );

  useEffect(() => {
    function onGlobalKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      const dataGridElement = dataGridRef.current;
      if (!dataGridElement) return;

      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!dataGridElement.contains(target)) return;

      const currentState = store.getState();
      const hasSelections =
        currentState.selectionState.selectedCells.size > 0 ||
        Object.keys(currentState.rowSelection).length > 0;

      if (hasSelections) {
        event.preventDefault();
        event.stopPropagation();
        onSelectionClear();
      }
    }

    window.addEventListener("keydown", onGlobalKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onGlobalKeyDown, true);
    };
  }, [store, onSelectionClear]);

  useEffect(() => {
    const currentState = store.getState();
    const autoFocus = propsRef.current.autoFocus;

    if (
      autoFocus &&
      data.length > 0 &&
      columns.length > 0 &&
      !currentState.focusedCell
    ) {
      if (navigableColumnIds.length > 0) {
        const rafId = requestAnimationFrame(() => {
          if (typeof autoFocus === "object") {
            const { rowIndex, columnId } = autoFocus;
            if (columnId) {
              focusCell(rowIndex ?? 0, columnId);
            }
            return;
          }

          const firstColumnId = navigableColumnIds[0];
          if (firstColumnId) {
            focusCell(0, firstColumnId);
          }
        });
        return () => cancelAnimationFrame(rafId);
      }
    }
  }, [store, propsRef, data, columns, navigableColumnIds, focusCell]);

  // Restore focus to container when virtualized cells are unmounted
  useEffect(() => {
    const container = dataGridRef.current;
    if (!container) return;

    function onFocusOut(event: FocusEvent) {
      if (focusGuardRef.current) return;

      const currentContainer = dataGridRef.current;
      if (!currentContainer) return;

      const currentState = store.getState();

      if (!currentState.focusedCell || currentState.editingCell) return;

      const relatedTarget = event.relatedTarget;

      const isFocusMovingOutsideGrid = !(
        relatedTarget && currentContainer.contains(relatedTarget as Node)
      );

      const isFocusMovingToPopover = isInPopover(relatedTarget);

      if (isFocusMovingOutsideGrid && !isFocusMovingToPopover) {
        const { rowIndex, columnId } = currentState.focusedCell;
        const cellKey = getCellKey(rowIndex, columnId);
        const cellElement = cellMapRef.current.get(cellKey);

        requestAnimationFrame(() => {
          if (focusGuardRef.current) return;

          if (cellElement && document.body.contains(cellElement)) {
            cellElement.focus();
          } else {
            currentContainer.focus();
          }
        });
      }
    }

    container.addEventListener("focusout", onFocusOut);

    return () => {
      container.removeEventListener("focusout", onFocusOut);
    };
  }, [store]);

  useEffect(() => {
    function onOutsideClick(event: MouseEvent) {
      if (event.button === 2) {
        return;
      }

      if (
        dataGridRef.current &&
        !dataGridRef.current.contains(event.target as Node)
      ) {
        const elements = document.elementsFromPoint(
          event.clientX,
          event.clientY
        );

        // Compensate for event.target bubbling up
        const isInsidePopover = elements.some((element) =>
          isInPopover(element)
        );

        if (!isInsidePopover) {
          blurCell();
          const currentState = store.getState();
          if (
            currentState.selectionState.selectedCells.size > 0 ||
            Object.keys(currentState.rowSelection).length > 0
          ) {
            onSelectionClear();
          }
        }
      }
    }

    document.addEventListener("mousedown", onOutsideClick);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
    };
  }, [store, blurCell, onSelectionClear]);

  useEffect(() => {
    function onSelectStart(event: Event) {
      event.preventDefault();
    }

    function onContextMenu(event: Event) {
      event.preventDefault();
    }

    function onCleanup() {
      document.removeEventListener("selectstart", onSelectStart);
      document.removeEventListener("contextmenu", onContextMenu);
      document.body.style.userSelect = "";
    }

    let prevIsSelecting = store.getState().selectionState.isSelecting;

    const onUnsubscribe = store.subscribe(() => {
      const isSelecting = store.getState().selectionState.isSelecting;
      if (isSelecting === prevIsSelecting) return;
      prevIsSelecting = isSelecting;
      if (isSelecting) {
        document.addEventListener("selectstart", onSelectStart);
        document.addEventListener("contextmenu", onContextMenu);
        document.body.style.userSelect = "none";
      } else {
        onCleanup();
      }
    });

    return () => {
      onCleanup();
      onUnsubscribe();
    };
  }, [store]);

  useIsomorphicLayoutEffect(() => {
    const rafId = requestAnimationFrame(() => {
      rowVirtualizer.measure();
    });
    return () => cancelAnimationFrame(rafId);
  }, [
    rowHeight,
    table.state.columnFilters,
    table.state.columnOrder,
    table.state.columnPinning,
    table.state.columnSizing,
    table.state.columnVisibility,
    table.state.rowSelection,
    table.state.sorting,
  ]);

  // Calculate virtual values outside of child render to avoid flushSync issues
  const virtualTotalSize = rowVirtualizer.getTotalSize();
  const virtualItems = rowVirtualizer.getVirtualItems();
  const measureElement = rowVirtualizer.measureElement;

  return useMemo(
    () => ({
      activeSearchMatch,
      adjustLayout,
      cellSelectionMap,
      columnSizeVars,
      columns,
      contextMenu,
      dataGridRef,
      editingCell,
      focusedCell,
      footerRef,
      headerRef,
      measureElement,
      onRowAdd: propsRef.current.onRowAdd ? onRowAdd : undefined,
      pasteDialog,
      rowHeight,
      rowMapRef,
      searchMatchesByRow,
      searchState,
      table,
      tableMeta,
      virtualItems,
      virtualTotalSize,
    }),
    [
      propsRef,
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
      onRowAdd,
      adjustLayout,
    ]
  );
}
