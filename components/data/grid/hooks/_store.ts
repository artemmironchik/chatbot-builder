import type {
  ColumnFiltersState,
  RowSelectionState,
  SortingState,
} from "@tanstack/react-table";
import { useCallback, useSyncExternalStore } from "react";

import type {
  CellPosition,
  ContextMenuState,
  PasteDialogState,
  RowHeightValue,
  SelectionState,
} from "~/components/data/grid/types";

export const DEFAULT_ROW_HEIGHT = "short";
export const OVERSCAN = 6;
export const VIEWPORT_OFFSET = 1;
export const HORIZONTAL_PAGE_SIZE = 5;
export const SCROLL_SYNC_RETRY_COUNT = 16;
export const MIN_COLUMN_SIZE = 60;
export const MAX_COLUMN_SIZE = 800;
export const NON_NAVIGABLE_COLUMN_IDS = new Set(["select", "actions"]);

export const DOMAIN_REGEX = /^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i;
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}.*)?$/;
export const TRUTHY_BOOLEANS = new Set(["true", "1", "yes", "checked"]);
export const VALID_BOOLEANS = new Set([
  "true",
  "false",
  "1",
  "0",
  "yes",
  "no",
  "checked",
  "unchecked",
]);

export interface DataGridState {
  columnFilters: ColumnFiltersState;
  contextMenu: ContextMenuState;
  cutCells: Set<string>;
  editingCell: CellPosition | null;
  focusedCell: CellPosition | null;
  lastClickedRowId: string | null;
  matchIndex: number;
  pasteDialog: PasteDialogState;
  rowHeight: RowHeightValue;
  rowSelection: RowSelectionState;
  searchMatches: CellPosition[];
  searchOpen: boolean;
  searchQuery: string;
  selectionState: SelectionState;
  sorting: SortingState;
}

export interface DataGridStore {
  batch: (fn: () => void) => void;
  getState: () => DataGridState;
  notify: () => void;
  setState: <K extends keyof DataGridState>(
    key: K,
    value: DataGridState[K]
  ) => void;
  subscribe: (callback: () => void) => () => void;
}

export function useStore<T>(
  store: DataGridStore,
  selector: (state: DataGridState) => T
): T {
  const getSnapshot = useCallback(
    () => selector(store.getState()),
    [store, selector]
  );

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
