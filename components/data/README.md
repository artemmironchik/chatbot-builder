# Data Table & Data Grid

Two composable surfaces sharing one foundation: **TanStack Table v8** + **nuqs** + **Base UI** + **coss UI**.

- **Data Table** (`components/data-table/`) — read-only, paginated, URL-synced. Ported from diceui (Radix → Base UI), extended with [sadmann7/tablecn](https://github.com/sadmann7/tablecn) features: AND/OR filter builder, command-palette filter, multi-column draggable sort, floating action bar, row-action dropdown.
- **Data Grid** (`components/data-grid/`) — editable spreadsheet on top of the same primitives. Adds cell-level editing (9 variants), rectangular cell selection, copy/cut/paste (TSV), undo/redo, full-text search, row virtualization, configurable row heights, RTL.

**Grid reuses table's parsers, in-memory adapter, filter/sort/view menus, column-pinning utilities, and `ColumnMeta` augmentation** — URL state and operator vocabulary are identical, so a column definition can power either surface.

---

## When to use which

| Need                                                | Use         |
| --------------------------------------------------- | ----------- |
| Paginated read-only listing, server-side queries    | Data Table  |
| Bulk row-actions on selection (status, delete, CSV) | Data Table  |
| Per-row Edit/Delete dropdown opening a sheet/dialog | Data Table  |
| Inline cell editing, paste from spreadsheet, undo   | Data Grid   |
| Rectangular cell selection, find/replace, RTL       | Data Grid   |
| Virtual scroll over thousands of in-memory rows     | Data Grid   |

Both surfaces support filters + sort + column visibility + pinning via the **same** menu components.

---

## Shared foundation (`components/data-table/`)

| File                                   | Purpose                                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `data-table-filter-list.tsx`           | Popover AND/OR filter **builder**. Draggable rows via `~/ui/sortable`. Re-exported as `DataGridFilterMenu`. |
| `data-table-filter-menu.tsx`           | Command-palette filter UI — type to search columns, pick, type value, commit as chip.                     |
| `data-table-sort-list.tsx`             | Multi-column draggable sort popover. Re-exported as `DataGridSortMenu`.                                   |
| `data-table-view-options.tsx`          | Column visibility `DropdownMenu`. Re-exported as `DataGridViewMenu`.                                      |
| `data-table-range-filter.tsx`          | Dual min/max `number-field` for `isBetween` operator.                                                     |
| `data-table-faceted-filter.tsx`        | `DropdownMenu` multi-select with counts.                                                                  |
| `data-table-date-filter.tsx`           | Popover + `Calendar` date / range filter.                                                                 |
| `data-table-slider-filter.tsx`         | Inline range slider.                                                                                      |
| `filter-clear-affix.tsx`               | Shared clear affix — `<span role="button">` rendered via `useRender` to avoid nested `<button>` in triggers. |
| `config.ts`                            | `dataTableConfig` — operator/variant/sort-order enums.                                                    |
| `parsers.ts`                           | nuqs `createParser` with zod validation for `sort` + `filters`. Used by both surfaces.                    |
| `types.ts`                             | `ExtendedColumnFilter`, `ExtendedColumnSort`, `DataTableRowAction`, module-augmented `ColumnMeta`.        |
| `utils.ts`                             | `getColumnPinningStyle`, `getFilterOperators`, `getDefaultFilterOperator`, `getValidFilters`.             |
| `in-memory.ts`                         | Client adapter — `applyAdvancedFilters`, `applyBasicFilters`, `applySorts`. Grid uses `applyAdvancedFilters` before virtualization. |
| `prisma.ts`                            | Server adapter — `buildPrismaWhere`, `buildPrismaOrderBy`. Table-only (grid is in-memory).               |

---

## Data Table parts

| File                              | Purpose                                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------------------- |
| `data-table.tsx`                  | Shell — `<Table>`, pagination, column pinning, slot for floating `actionBar`.            |
| `data-table-toolbar.tsx`          | **Basic** toolbar — per-column inline filters (`variant`-switched).                      |
| `data-table-advanced-toolbar.tsx` | **Advanced** toolbar — slot for FilterList / FilterMenu / SortList + ViewOptions.        |
| `data-table-column-header.tsx`    | Header with sort/hide `DropdownMenu`.                                                    |
| `data-table-pagination.tsx`       | Per-page `Select` + prev/next/first/last buttons + selection count.                      |
| `data-table-action-bar.tsx`       | Floating bulk-ops bar bound to table selection (`~/ui/action-bar` wrapper).              |
| `data-table-skeleton.tsx`         | Suspense skeleton.                                                                       |
| `hooks.ts`                        | `useDataTable<TData>` — TanStack Table + nuqs URL state.                                 |

---

## Data Grid parts (`components/data-grid/`)

| File                                | Purpose                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `data-grid.tsx`                     | Shell — virtualized rows, header, footer, search bar, paste dialog, context menu.                |
| `hooks.ts`                          | `useDataGrid<TData>` — TanStack Table + virtualizer + selection/edit/paste/search state.         |
| `data-grid-cell.tsx`                | Cell dispatcher routing on `meta.cell.variant`. Memoized with shallow compare.                   |
| `data-grid-cell-variants.tsx`       | 9 editable variants: short-text, long-text, number, checkbox, select, multi-select, date, file, link. Each handles editor UI, validation, undo tracking. |
| `data-grid-cell-wrapper.tsx`        | Layout wrapper applying focus/selection/editing styles.                                          |
| `data-grid-row.tsx`                 | Single virtual row — maps cells, applies focus/selection styles.                                 |
| `data-grid-column-header.tsx`       | Header cell — sort + filter trigger + column resize.                                             |
| `data-grid-select-column.tsx`       | `getDataGridSelectColumn()` — checkbox column with row numbers; shift-click range select.        |
| `data-grid-context-menu.tsx`        | Right-click menu — copy, cut, clear, delete rows.                                                |
| `data-grid-paste-dialog.tsx`        | Prompts user to expand rows or discard overflow when pasted block exceeds existing rows.         |
| `data-grid-search.tsx`              | Find bar — prev/next, match count. Cmd+F to open.                                                |
| `data-grid-row-height-menu.tsx`     | Row-height picker (short/medium/tall/extra-tall → 36/56/76/96px).                                |
| `data-grid-keyboard-shortcuts.tsx`  | Searchable shortcut dialog (Cmd+/), conditional on enabled features.                             |
| `data-grid-filter-menu.tsx`         | Re-export of `DataTableFilterList`.                                                              |
| `data-grid-sort-menu.tsx`           | Re-export of `DataTableSortList`.                                                                |
| `data-grid-view-menu.tsx`           | Re-export of `DataTableViewOptions`.                                                             |
| `data-grid-skeleton.tsx`            | Suspense skeleton.                                                                               |
| `use-undo-redo.ts`                  | `useDataGridUndoRedo()` — history of cell updates + row add/delete; 300ms batching, 100-entry cap. |
| `types.ts`                          | `CellOpts`, `SelectionState`, `SearchState`, `PasteDialogState`, `RowHeightValue`, `TableMeta` extensions. |
| `utils.ts`                          | `getCellKey`, `parseTsv`, `getColumnPinningStyle`, scroll-into-view, etc.                        |

---

## Column meta

The `ColumnMeta` augmentation in `data-table/types.ts` adds typed fields to every `ColumnDef.meta` across the project.

```tsx
{
  id: "status",
  accessorKey: "status",
  enableColumnFilter: true,
  meta: {
    label: "Status",
    variant: "multiSelect",             // filter UI
    options: STATUS_OPTIONS,            // { label, value, icon?, count? }[]
    placeholder: "Select status…",
    icon: CheckCircleIcon,
    cell: { variant: "select", options: STATUS_OPTIONS }, // grid editor (grid only)
  },
}
```

**Filter `variant`** (both surfaces): `text`, `number`, `range`, `date`, `dateRange`, `boolean`, `select`, `multiSelect`. `range` accepts `range: [min, max]` and `unit?: string`.

**Cell `meta.cell`** (grid only) — picks the in-place editor:

| `cell.variant`  | Extra options                              | Editor                          |
| --------------- | ------------------------------------------ | ------------------------------- |
| `short-text`    | —                                          | inline `<input>`                |
| `long-text`     | —                                          | textarea popover                |
| `number`        | `min?`, `max?`, `step?`                    | numeric `<input>`               |
| `checkbox`      | —                                          | inline checkbox                 |
| `select`        | `options[]`                                | combobox                        |
| `multi-select`  | `options[]`                                | multi combobox (chips)          |
| `date`          | `format?`                                  | calendar popover                |
| `file`          | `maxFileSize?`, `maxFiles?`, `accept?`, `multiple?` | file-upload trigger    |
| `link`          | —                                          | URL input                       |

---

## Two table toolbar modes

### Basic — per-column inline filters

```tsx
<DataTable table={table}>
  <DataTableToolbar table={table} />
</DataTable>
```

### Advanced — opt into AND/OR builder or command-palette

```tsx
<DataTable table={table}>
  <DataTableAdvancedToolbar table={table}>
    <DataTableFilterList table={table} />
    {/* or <DataTableFilterMenu table={table} /> */}
    <DataTableSortList table={table} />
  </DataTableAdvancedToolbar>
</DataTable>
```

Both modes coexist — pick per table.

---

## Grid wire-up

```tsx
const { trackCellsUpdate, trackRowsAdd, trackRowsDelete } = useDataGridUndoRedo({
  data,
  getRowId: (r) => r.id,
  onDataChange: setData,
});

const columns = [
  getDataGridSelectColumn<Person>({ enableRowMarkers: true }),
  ...buildPersonColumns(),
];

const grid = useDataGrid<Person>({
  columns,
  data,
  dir,                          // "ltr" | "rtl"
  enableColumnSelection: true,
  enablePaste: true,
  enableSearch: true,
  getRowId: (r) => r.id,
  initialState: { columnPinning: { end: [], start: ["select"] } },
  onDataChange,                 // → trackCellsUpdate + setData
  onFilesUpload,                // ({ files, rowIndex, columnId }) => Promise<FileCellData[]>
  onFilesDelete,                // ({ fileIds, rowIndex, columnId }) => void
  onRowAdd,                     // () => Partial<CellPosition> | null  (focus target)
  onRowsAdd,                    // (count) => void
  onRowsDelete,                 // (rows) => void
  onPaste,                      // (updates: CellUpdate[]) => void
  queryKeysPrefix: "people",    // → ?people_filters=, ?people_sort=
  readOnly,                     // disables editing
});

return (
  <>
    <DataGridFilterMenu table={grid.table} />
    <DataGridSortMenu table={grid.table} />
    <DataGridRowHeightMenu table={grid.table} />
    <DataGridViewMenu table={grid.table} />
    <DataGridKeyboardShortcuts
      enablePaste enableSearch enableRowAdd enableRowsDelete enableUndoRedo
    />
    <DataGrid {...grid} dir={dir} height={520} stretchColumns />
  </>
);
```

The `useDataGrid` return exposes refs (`dataGridRef`, `headerRef`, `rowMapRef`, `footerRef`), virtualizer (`virtualItems`, `virtualTotalSize`, `measureElement`), CSS sizing (`columnSizeVars`), live state (`cellSelectionMap`, `focusedCell`, `editingCell`, `rowHeight`, `searchState`, `contextMenu`, `pasteDialog`), and ~20 handlers — spread via `{...grid}` into `<DataGrid>`.

**No server adapter for the grid.** Caller owns persistence: wrap `onDataChange`, `onPaste`, `onRowsDelete`, `onFilesUpload` with API calls.

---

## URL schema (both surfaces)

| Key            | Parser                                  | Example                                                                |
| -------------- | --------------------------------------- | ---------------------------------------------------------------------- |
| `page`         | integer (table only)                    | `?page=2`                                                              |
| `perPage`      | integer (table only)                    | `?perPage=25`                                                          |
| `sort`         | JSON array, zod-validated, id-whitelist | `?sort=%5B%7B"id":"createdAt","desc":true%7D%5D`                       |
| `filters`      | JSON array of `ExtendedColumnFilter`    | `?filters=%5B%7B"id":"status","operator":"inArray","value":["done"]... |
| `joinOperator` | `"and"` \| `"or"`                       | `?joinOperator=or`                                                     |

`parsers.ts` `safeParse`s — malformed URLs resolve to defaults instead of throwing.

- **Table**: override per table via `useDataTable({ queryKeys: { filters: "f", sort: "s" } })`.
- **Grid**: namespace via `useDataGrid({ queryKeysPrefix: "people" })` → `?people_filters=`, `?people_sort=`, `?people_joinOperator=`.

Grid has no URL params for cell selection, editing, search, or row height — session-only.

---

## Row-action pattern (table)

For per-row Edit / Delete / etc., add a display column that opens a `DropdownMenu`. Lift selected `rowAction` state in the parent so `<UpdateSheet>` / `<DeleteDialog>` can react:

```tsx
const [rowAction, setRowAction] = useState<DataTableRowAction<Task> | null>(
  null
);

const columns: ColumnDef<Task>[] = [
  /* … data columns … */
  {
    id: "actions",
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button size="icon" variant="ghost" />}>
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => setRowAction({ row, variant: "update" })}
          >
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setRowAction({ row, variant: "delete" })}
            variant="destructive"
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

return (
  <>
    <DataTable table={table}>…</DataTable>
    <UpdateTaskSheet
      open={rowAction?.variant === "update"}
      onOpenChange={(open) => !open && setRowAction(null)}
      row={rowAction?.variant === "update" ? rowAction.row : null}
    />
    <DeleteTaskDialog
      open={rowAction?.variant === "delete"}
      onOpenChange={(open) => !open && setRowAction(null)}
      row={rowAction?.variant === "delete" ? rowAction.row : null}
    />
  </>
);
```

Extend `DataTableRowAction<TData>`'s `variant` union (`"update" | "delete"`) locally if you need more variants.

---

## Action bar (table bulk operations)

Mount `DataTableActionBar` _outside_ the `<DataTable>` tree — it portals to `document.body`. Pass the table; it auto-opens when `getFilteredSelectedRowModel().rows.length > 0` and deselects all on close.

```tsx
<DataTableActionBar table={table}>
  <DropdownMenu>
    <DropdownMenuTrigger render={<DataTableActionBarItem />}>
      <CheckCircle2Icon /> Status
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      {STATUS_OPTIONS.map((opt) => (
        <DropdownMenuItem
          key={opt.value}
          onClick={() => onBulkStatus(opt.value)}
        >
          {opt.label}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
  <DataTableActionBarItem onClick={onExportCSV}>
    <DownloadIcon /> Export
  </DataTableActionBarItem>
  <DataTableActionBarItem onClick={onBulkDelete} variant="destructive">
    <Trash2Icon /> Delete
  </DataTableActionBarItem>
</DataTableActionBar>
```

Use `toasts.add({ type: "success", title: "…" })` from `~/ui/toast` for completion feedback. Wrap async work in `startTransition` for non-blocking bulk ops.

For CSV export, `export-to-csv` is installed — see showcase `exportRowsToCsv` for a minimal config.

---

## Grid: selection, undo/redo, paste, search

**Cell selection model.** Tracked as `Map<rowIndex, Set<cellKey>>` where `cellKey = "rowIndex:columnId"`. Per-row stable Sets prevent unnecessary row re-renders when selection grows. Range tracked separately as `{ start, end }` for rectangle drag. Row selection (checkbox column) is independent of cell selection.

**Undo/redo.** `useDataGridUndoRedo()` records three entry kinds: `cells_update`, `rows_add`, `rows_delete`. Pending cell edits batch with a 300ms debounce so a multi-keystroke edit becomes one history entry. 100-entry cap; oldest dropped on overflow. Each undo/redo emits a toast. Shortcut handlers ignore key events when focus is in `<input>` / `<textarea>` / popover.

**Paste.** TSV parsed from clipboard (handles quoted fields, embedded tabs/newlines). Per-cell coercion follows `meta.cell.variant`: `number` → `parseFloat`, `checkbox` → truthy set (`"true" | "1" | "yes" | "checked"`), `select` → matched by label or value, `file` → JSON-decoded. If the pasted block has more rows than the target, the **PasteDialog** asks: expand rows or keep existing. Expand calls `onRowsAdd(count)` and waits up to 5s for the new rows to materialize before committing updates. Invalid cells skipped silently.

**Copy/cut.** Serializes selection to TSV with variant-aware encoding (multi-value cells JSON-stringified). Cut marks cells with a "cut" outline until paste or Esc.

**Search.** Cmd+F opens the find bar; matches highlight live across all visible cells. Enter / Shift+Enter walk next/prev. `searchState.matches` exposes count + active index for custom UIs.

**Row height.** Four presets (36 / 56 / 76 / 96 px). `DataGridRowHeightMenu` calls `TableMeta.onRowHeightChange`. Virtualizer remeasures via `measureElement`.

---

## Keyboard shortcuts

### Both surfaces

| Shortcut             | Target          | Action               |
| -------------------- | --------------- | -------------------- |
| `Ctrl/Cmd+Shift+S`   | global          | Toggle sort popover  |
| `Ctrl/Cmd+Shift+F`   | global          | Toggle filter popup  |
| `Backspace`/`Delete` | sort trigger    | Clear all sort       |
| `Backspace`/`Delete` | filter trigger  | Remove last filter   |
| `Backspace`/`Delete` | filter row      | Remove row           |

### Data Table only

| Shortcut             | Target          | Action               |
| -------------------- | --------------- | -------------------- |
| `Esc`                | action bar      | Deselect all         |

### Data Grid only

**Navigation** — Arrows (move) · Tab/Shift+Tab (next/prev cell) · Home/End (row edges) · Ctrl+Home/End (grid corners) · Ctrl+↑/↓ (column edges) · PageUp/Down (vertical scroll) · Alt+PageUp/Down (horizontal scroll).

**Selection** — Shift+Arrows (extend rectangle) · Ctrl+A (all) · Ctrl+Shift+Arrows (extend to edge) · Shift+Click (range) · Ctrl+Click (toggle cell) · Esc (clear).

**Editing** — Enter / F2 / double-click (start) · Shift+Enter (insert row below, if `enableRowAdd`) · Delete / Backspace (clear) · Ctrl+Backspace / Ctrl+Delete (delete selected rows).

**Clipboard** — Ctrl+C (copy TSV) · Ctrl+X (cut) · Ctrl+V (paste, dialog if overflow).

**Undo/Redo** — Ctrl+Z / Cmd+Z · Ctrl+Shift+Z / Cmd+Shift+Z.

**Search** — Ctrl+F / Cmd+F (open) · Enter / Shift+Enter (next/prev) · Esc (close).

**Help** — Ctrl+/ / Cmd+/ (shortcut dialog).

All shortcuts ignored when focus is inside `<input>`, `<textarea>`, or `contentEditable`.

---

## Adapters

Both adapters share the operator vocabulary defined by `ExtendedColumnFilter` + `SortingState`, so URL state round-trips produce identical rows whichever backend you wire up. `getValidFilters` in `utils.ts` strips empty filters before delegating.

### In-memory (`data-table/in-memory.ts`)

For showcase demos, prototypes, small client-side datasets, **and the data-grid** (which calls `applyAdvancedFilters` internally before virtualization):

```tsx
import {
  applyAdvancedFilters,
  applyBasicFilters,
  applySorts,
} from "~/components/data/table/in-memory";

const filtered = applyAdvancedFilters(rows, filters, joinOperator);
const sorted = applySorts(filtered, sorting);
```

See `components/showcase/examples/data-table.tsx` for a full table wire-up against URL state.

### Prisma (`data-table/prisma.ts`) — table only

Returns plain objects shaped like Prisma's `WhereInput` / `OrderByInput` — caller casts at the call site, so there's no `@prisma/client` peer dependency on the component kit:

```ts
import {
  buildPrismaOrderBy,
  buildPrismaWhere,
} from "~/components/data/table/prisma";

const where = buildPrismaWhere(filters, joinOperator) as Prisma.TaskWhereInput;
const orderBy = buildPrismaOrderBy(sorting) as Prisma.TaskOrderByWithRelationInput[];
prisma.task.findMany({ where, orderBy, skip, take });
```

Caveats: string operators emit `mode: "insensitive"` (Postgres + MongoDB only — drop `mode` or pre-lowercase for MySQL/SQLite); `isEmpty` / `isNotEmpty` check `null` only, not empty strings.

The data grid is **in-memory only**. For server persistence, the caller wraps `onDataChange` / `onPaste` / `onRowsDelete` / `onFilesUpload` with API calls.

---

## Showcase

- **Table**: `components/showcase/examples/data-table.tsx` — basic + advanced toolbars, action bar, row-actions, in-memory adapter against URL state.
- **Grid**: `components/showcase/examples/data-grid.tsx` (+ `_data-grid/seeds.ts`, `_data-grid/columns.tsx`) — editable Person grid with all 9 cell variants, RTL toggle, file uploads, undo/redo, paste, search, namespaced URL state (`?people_*`).

---

## Checklist for new tables

1. Define `ColumnDef<T>[]` with `meta.variant` + `meta.options` per filter column.
2. Pick basic (`DataTableToolbar`) or advanced (`DataTableAdvancedToolbar` + list/menu + sort-list) toolbar.
3. Use `useDataTable` (server-paginated) **or** `useTable` + `meta.queryKeys` (client-side) — either works with the advanced components.
4. Optional: add `id: "actions"` display column + lifted `rowAction` state for per-row edit/delete.
5. Optional: mount `DataTableActionBar` outside the table for bulk operations.
6. Test URL round-trip: add filters, reload, verify state restores.

## Checklist for new grids

1. Define `ColumnDef<T>[]` with `meta.cell.variant` per editable column (+ `meta.variant` / `meta.options` if you also want filter/sort on it — same `meta` powers both).
2. Prepend `getDataGridSelectColumn<T>()` if you want checkboxes + row markers; pin it to the start via `initialState.columnPinning`.
3. Wire `useDataGridUndoRedo` and feed its `trackCellsUpdate` / `trackRowsAdd` / `trackRowsDelete` from your `onDataChange` / `onRowsAdd` / `onRowsDelete` callbacks.
4. Call `useDataGrid({ columns, data, getRowId, … })`; spread the return into `<DataGrid {...grid} />`.
5. Mount `DataGridFilterMenu` / `DataGridSortMenu` / `DataGridViewMenu` / `DataGridRowHeightMenu` / `DataGridKeyboardShortcuts` alongside.
6. If multiple grids share a page, set `queryKeysPrefix` per grid to namespace URL params.
7. For server persistence, intercept `onDataChange` / `onPaste` / `onRowsDelete` / `onFilesUpload` and call your API; keep undo/redo client-side.
