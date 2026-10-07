import type { Cell, ExtractTableMeta, RowData } from "@tanstack/react-table";

import type { DataGridFeatures } from "~/components/data/shared/features";

import type { Option } from "~/types";

export type RowHeightValue = "short" | "medium" | "tall" | "extra-tall";

export type CellOpts =
  | {
      variant: "short-text";
    }
  | {
      variant: "long-text";
    }
  | {
      variant: "number";
      min?: number;
      max?: number;
      step?: number;
    }
  | {
      variant: "select";
      options: Option[];
    }
  | {
      variant: "multi-select";
      options: Option[];
    }
  | {
      variant: "checkbox";
    }
  | {
      variant: "date";
    }
  | {
      variant: "url";
    }
  | {
      variant: "file";
      maxFileSize?: number;
      maxFiles?: number;
      accept?: string;
      multiple?: boolean;
    };

export interface CellUpdate {
  columnId: string;
  rowIndex: number;
  value: unknown;
}

// The `ColumnMeta`/`TableMeta` shapes that lived here as a `declare module` augmentation now live in the `columnMeta`/`tableMeta` slots of `dataGridFeatures` in `~/components/data/shared/features`. v9 resolves those slots ahead of the global interfaces, so a `declare module` block here would be silently ignored for any table built with a concrete feature set.

export interface CellPosition {
  columnId: string;
  rowIndex: number;
}

export interface CellRange {
  end: CellPosition;
  start: CellPosition;
}

export interface SelectionState {
  isSelecting: boolean;
  selectedCells: Set<string>;
  selectionRange: CellRange | null;
}

export interface ContextMenuState {
  open: boolean;
  x: number;
  y: number;
}

export interface PasteDialogState {
  clipboardText: string;
  open: boolean;
  rowsNeeded: number;
}

export type NavigationDirection =
  | "up"
  | "down"
  | "left"
  | "right"
  | "home"
  | "end"
  | "ctrl+up"
  | "ctrl+down"
  | "ctrl+home"
  | "ctrl+end"
  | "pageup"
  | "pagedown"
  | "pageleft"
  | "pageright";

export interface SearchState {
  matchIndex: number;
  onNavigateToNextMatch: () => void;
  onNavigateToPrevMatch: () => void;
  onSearch: (query: string) => void;
  onSearchOpenChange: (open: boolean) => void;
  onSearchQueryChange: (query: string) => void;
  searchMatches: CellPosition[];
  searchOpen: boolean;
  searchQuery: string;
}

export interface DataGridCellProps<TData extends RowData> {
  cell: Cell<DataGridFeatures, TData, unknown>;
  columnId: string;
  isActiveSearchMatch: boolean;
  isEditing: boolean;
  isFocused: boolean;
  isSearchMatch: boolean;
  isSelected: boolean;
  readOnly: boolean;
  rowHeight: RowHeightValue;
  rowIndex: number;
  tableMeta: ExtractTableMeta<DataGridFeatures, TData>;
}

export interface FileCellData {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}
