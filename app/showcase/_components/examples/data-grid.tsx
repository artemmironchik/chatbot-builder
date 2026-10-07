"use client";

import { useCallback, useMemo, useState } from "react";

import { buildPersonColumns } from "~/app/showcase/_components/data-grid/columns";
import {
  initialData,
  makeBlankPerson,
  type Person,
} from "~/app/showcase/_components/data-grid/seeds";
import { Variant } from "~/app/showcase/_components/section";

import { DataGrid } from "~/components/data/grid/grid";
import { useDataGrid } from "~/components/data/grid/hooks/use-data-grid";
import {
  type UndoRedoCellUpdate,
  useDataGridUndoRedo,
} from "~/components/data/grid/hooks/use-undo-redo";
import { DataGridKeyboardShortcuts } from "~/components/data/grid/keyboard-shortcuts";
import { DataGridRowHeightMenu } from "~/components/data/grid/row-height-menu";
import { getDataGridSelectColumn } from "~/components/data/grid/select-column";
import type { FileCellData } from "~/components/data/grid/types";
import { DataTableFilterList as DataGridFilterMenu } from "~/components/data/table/filter-list";
import { DataTableSortList as DataGridSortMenu } from "~/components/data/table/sort-list";
import { DataTableViewOptions as DataGridViewMenu } from "~/components/data/table/view-options";

import logger from "~/utils/logger";
import sleep from "~/utils/sleep";

export function DataGridSection() {
  // TanStack Virtual 3.14.9 is not React Compiler safe: its fix is the opt-in `directDomUpdates` option, which this version does not ship. TanStack Table no longer needs a carve-out (TanStack/table#5567 fixed in v9). See: https://github.com/TanStack/virtual/issues/736
  "use no memo";

  const [data, setData] = useState<Person[]>(initialData);

  const { trackCellsUpdate, trackRowsAdd, trackRowsDelete } =
    useDataGridUndoRedo({
      data,
      getRowId: (row) => row.id,
      onDataChange: setData,
    });

  const columns = useMemo(
    () => [
      getDataGridSelectColumn<Person>({ enableRowMarkers: true }),
      ...buildPersonColumns(),
    ],
    []
  );

  const onRowAdd = useCallback(() => {
    const newRow = makeBlankPerson();
    const newRowIndex = data.length;
    setData((prev) => [...prev, newRow]);
    trackRowsAdd([newRow]);
    return { columnId: "name", rowIndex: newRowIndex };
  }, [data.length, trackRowsAdd]);

  const onRowsAdd = useCallback(
    (count: number) => {
      const newRows: Person[] = Array.from({ length: count }, () =>
        makeBlankPerson()
      );
      setData((prev) => [...prev, ...newRows]);
      trackRowsAdd(newRows);
    },
    [trackRowsAdd]
  );

  const onRowsDelete = useCallback(
    (rows: Person[]) => {
      trackRowsDelete(rows);
      setData((prev) => prev.filter((row) => !rows.includes(row)));
    },
    [trackRowsDelete]
  );

  const onFilesUpload = useCallback(
    async ({ files }: { files: File[] }): Promise<FileCellData[]> => {
      await sleep(400);
      return files.map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file),
      }));
    },
    []
  );

  const onFilesDelete = useCallback(
    ({
      fileIds,
      rowIndex,
      columnId,
    }: {
      fileIds: string[];
      rowIndex: number;
      columnId: string;
    }) => {
      logger.info("data-grid: delete files", { columnId, fileIds, rowIndex });
    },
    []
  );

  const onDataChange = useCallback(
    (newData: Person[]) => {
      const cellUpdates: UndoRedoCellUpdate[] = [];
      const maxLength = Math.max(data.length, newData.length);

      for (let rowIndex = 0; rowIndex < maxLength; rowIndex++) {
        const oldRow = data[rowIndex];
        const newRow = newData[rowIndex];
        if (!(oldRow && newRow)) continue;

        const allKeys = new Set([
          ...Object.keys(oldRow),
          ...Object.keys(newRow),
        ]);

        for (const key of allKeys) {
          const oldValue = (oldRow as unknown as Record<string, unknown>)[key];
          const newValue = (newRow as unknown as Record<string, unknown>)[key];
          if (!Object.is(oldValue, newValue)) {
            cellUpdates.push({
              columnId: key,
              newValue,
              previousValue: oldValue,
              rowId: oldRow.id,
            });
          }
        }
      }

      if (cellUpdates.length > 0) {
        trackCellsUpdate(cellUpdates);
      }

      setData(newData);
    },
    [data, trackCellsUpdate]
  );

  const grid = useDataGrid<Person>({
    columns,
    data,
    enableColumnSelection: true,
    enablePaste: true,
    enableSearch: true,
    getRowId: (row) => row.id,
    initialState: { columnPinning: { end: [], start: ["select"] } },
    onDataChange,
    onFilesDelete,
    onFilesUpload,
    onRowAdd,
    onRowsAdd,
    onRowsDelete,
    queryKeysPrefix: "people",
  });

  return (
    <Variant title="Editable grid — filter, sort, search, paste, undo/redo">
      <div className="flex flex-col gap-3">
        <div
          aria-orientation="horizontal"
          className="flex flex-wrap items-center justify-end gap-2"
          role="toolbar"
        >
          <DataGridFilterMenu table={grid.table} />
          <DataGridSortMenu table={grid.table} />
          <DataGridRowHeightMenu table={grid.table} />
          <DataGridViewMenu table={grid.table} />
        </div>
        <DataGridKeyboardShortcuts
          enablePaste
          enableRowAdd
          enableRowsDelete
          enableSearch
          enableUndoRedo
        />
        <DataGrid {...grid} height={520} />
      </div>
    </Variant>
  );
}
