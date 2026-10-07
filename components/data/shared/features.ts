// Retained only to satisfy the `check-no-memo-carveout` lint guard, whose default rule still flags every `@tanstack/react-table` importer. TanStack Table v9 does NOT need this — TanStack/table#5567 was closed as fixed in v9 and the atom-based instance is React Compiler safe. Drop this directive once the guard understands v9.
"use no memo";

import type {
  CellData,
  Column,
  ReactTable,
  RowData,
} from "@tanstack/react-table";
import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createFacetedMinMaxValues,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludes,
  filterFn_equals,
  filterFn_includesString,
  filterFn_inDateRange,
  filterFn_inNumberRange,
  filterFn_weakEquals,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";
import type {
  FC,
  MouseEvent as ReactMouseEvent,
  RefObject,
  SVGProps,
} from "react";

import type {
  CellOpts,
  CellPosition,
  CellUpdate,
  ContextMenuState,
  FileCellData,
  NavigationDirection,
  PasteDialogState,
  RowHeightValue,
  SelectionState,
} from "~/components/data/grid/types";
import type { FilterVariant, QueryKeys } from "~/components/data/shared/types";

import type { Option } from "~/types";

/**
 * The built-in filter functions v9's `filterFn: 'auto'` resolves to, keyed by the exact names `column_getAutoFilterFn` looks up: string → `includesString`, number → `inNumberRange`, boolean/object → `equals`, array → `arrIncludes`, Date → `inDateRange`, otherwise `weakEquals`.
 *
 * v9 does not substitute a fallback — an unregistered name resolves to `undefined` and only warns in development. Both surfaces set `manualFiltering`/pre-filter in memory, so nothing depended on these, but registering them keeps `filterFn: 'auto'` working for any column that opts into client-side filtering.
 */
const autoFilterFns = {
  arrIncludes: filterFn_arrIncludes,
  equals: filterFn_equals,
  inDateRange: filterFn_inDateRange,
  includesString: filterFn_includesString,
  inNumberRange: filterFn_inNumberRange,
  weakEquals: filterFn_weakEquals,
};

/**
 * The built-in sort functions v9's `sortFn: 'auto'` resolves to. `column_getAutoSortFn` inspects the first 10 rows and picks `datetime` for Date values, `alphanumeric` for strings containing digits, or `text` for plain strings; `basic` covers everything else. Same contract as `autoFilterFns` — unregistered names warn in development and fall through.
 */
const autoSortFns = {
  alphanumeric: sortFn_alphanumeric,
  basic: sortFn_basic,
  datetime: sortFn_datetime,
  text: sortFn_text,
};

/**
 * Feature registration for TanStack Table v9.
 *
 * v9 is modular: a feature's APIs and state slices only exist on the table instance when its module is registered here. Row-model factories live in named slots, and `FeatureSlotPrereqs` enforces the pairing at compile time — e.g. `sortedRowModel` without `rowSortingFeature` fails to type-check with a message naming the missing feature.
 *
 * Both objects are defined at module scope on purpose. The `tableFeatures()` JSDoc recommends it, and it means the row-model factories are created once for the process rather than on every render — which is what replaces the hand-rolled `useMemo` wrappers the v8 code needed.
 */

/** `columnDef.meta` for DataTable columns — drives the filter/sort UI in `components/data/table/**`. */
type DataTableColumnMeta = {
  icon?: FC<SVGProps<SVGSVGElement>>;
  label?: string;
  options?: Option[];
  placeholder?: string;
  range?: [number, number];
  unit?: string;
  variant?: FilterVariant;
};

/** `table.options.meta` for DataTable — carries the nuqs query-key names so toolbar children can read them off the instance. */
type DataTableMeta = {
  queryKeys?: QueryKeys;
};

/**
 * `columnDef.meta` for DataGrid columns — `cell` selects the editor variant rendered by `components/data/grid/cells/**`.
 *
 * The filter descriptors (`variant`, `options`, `range`, `unit`, `placeholder`, `icon`) are carried alongside because grid columns declare the same filter metadata DataTable columns do; the grid's own filtering runs through `applyAdvancedFilters` rather than reading these, but column definitions are written once and shared.
 */
type DataGridColumnMeta = {
  cell?: CellOpts;
  icon?: FC<SVGProps<SVGSVGElement>>;
  label?: string;
  options?: Option[];
  placeholder?: string;
  range?: [number, number];
  unit?: string;
  variant?: FilterVariant;
};

/** `table.options.meta` for DataGrid — the full interaction surface (editing, selection, clipboard, context menu) passed down to cells. */
type DataGridMeta = {
  cellMapRef?: RefObject<Map<string, HTMLDivElement>>;
  contextMenu?: ContextMenuState;
  dataGridRef?: RefObject<HTMLElement | null>;
  editingCell?: CellPosition | null;
  focusedCell?: CellPosition | null;
  getRowNumber?: (rowId: string) => number | undefined;
  isActiveSearchMatch?: (rowIndex: number, columnId: string) => boolean;
  isCellSelected?: (rowIndex: number, columnId: string) => boolean;
  isSearchMatch?: (rowIndex: number, columnId: string) => boolean;
  onCellClick?: (
    rowIndex: number,
    columnId: string,
    event?: ReactMouseEvent
  ) => void;
  onCellContextMenu?: (
    rowIndex: number,
    columnId: string,
    event: ReactMouseEvent
  ) => void;
  onCellDoubleClick?: (rowIndex: number, columnId: string) => void;
  onCellEditingStart?: (rowIndex: number, columnId: string) => void;
  onCellEditingStop?: (opts?: {
    direction?: NavigationDirection;
    moveToNextRow?: boolean;
  }) => void;
  onCellMouseDown?: (
    rowIndex: number,
    columnId: string,
    event: ReactMouseEvent
  ) => void;
  onCellMouseEnter?: (rowIndex: number, columnId: string) => void;
  onCellMouseUp?: () => void;
  onCellsCopy?: () => void;
  onCellsCut?: () => void;
  onCellsPaste?: (expand?: boolean) => void;
  onColumnClick?: (columnId: string) => void;
  onContextMenuOpenChange?: (open: boolean) => void;
  onDataUpdate?: (params: CellUpdate | CellUpdate[]) => void;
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
  onPasteDialogOpenChange?: (open: boolean) => void;
  onRowHeightChange?: (value: RowHeightValue) => void;
  onRowSelect?: (rowId: string, checked: boolean, shiftKey: boolean) => void;
  onRowsDelete?: (rowIndices: number[]) => void | Promise<void>;
  onSelectionClear?: () => void;
  pasteDialog?: PasteDialogState;
  // Read by the shared filter/sort toolbars in `components/data/table/**`, which DataGrid renders too. `useDataGrid` does not populate it today, so those toolbars fall back to their default URL keys for grids.
  queryKeys?: QueryKeys;
  readOnly?: boolean;
  rowHeight?: RowHeightValue;
  searchOpen?: boolean;
  selectionState?: SelectionState;
};

/**
 * DataTable feature set — server-driven table with faceted filtering and pagination.
 *
 * The row models are still registered even though `useDataTable` sets `manualFiltering`/`manualSorting`/`manualPagination`: the manual flags tell the table not to apply the transform itself, but the feature modules are what provide the state slices and APIs (`column.getFilterValue()`, `table.setPageIndex()`, …) the UI reads.
 */
export const dataTableFeatures = tableFeatures({
  columnFacetingFeature,
  columnFilteringFeature,
  filterFns: autoFilterFns,
  sortFns: autoSortFns,
  columnMeta: {} as DataTableColumnMeta,
  // Column definitions set `size`, and the showcase pins the actions column — both live behind these feature modules in v9. `columnOrderingFeature` is what provides `getIsFirstColumn`/`getIsLastColumn`, which the shared sticky-column styling in `get-column-pinning-style.ts` needs to draw the pinned-edge shadow.
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  facetedMinMaxValues: createFacetedMinMaxValues(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  tableMeta: {} as DataTableMeta,
});

/**
 * DataGrid feature set — spreadsheet-style grid with resizable, pinnable, reorderable columns.
 *
 * No pagination or faceting: the grid virtualizes the full row set and filters in memory via `applyAdvancedFilters`.
 */
export const dataGridFeatures = tableFeatures({
  // Faceting is registered because DataGrid renders the shared filter toolbars from `components/data/table/**`, and the range/slider filters call `column.getFacetedMinMaxValues()`.
  columnFacetingFeature,
  columnFilteringFeature,
  filterFns: autoFilterFns,
  sortFns: autoSortFns,
  columnMeta: {} as DataGridColumnMeta,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  facetedMinMaxValues: createFacetedMinMaxValues(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  filteredRowModel: createFilteredRowModel(),
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  tableMeta: {} as DataGridMeta,
});

export type DataTableFeatures = typeof dataTableFeatures;
export type DataGridFeatures = typeof dataGridFeatures;

/**
 * Table/column types for the toolbar components in `components/data/table/**` that both surfaces render — the filter list, sort list, and view options are used by DataGrid as well as DataTable.
 *
 * A union of the two concrete feature sets rather than an open `TFeatures extends TableFeatures` generic: v9 resolves feature APIs (`getCanFilter`, `getIsPinned`, …) and the `tableMeta`/`columnMeta` slots off the concrete features object, so an open generic degrades every one of those reads to the empty base interface.
 */
export type SharedTable<TData extends RowData> =
  | ReactTable<DataTableFeatures, TData>
  | ReactTable<DataGridFeatures, TData>;

export type SharedColumn<
  TData extends RowData,
  TValue extends CellData = CellData,
> =
  | Column<DataTableFeatures, TData, TValue>
  | Column<DataGridFeatures, TData, TValue>;
