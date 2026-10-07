import type { Row, RowData, useTable } from "@tanstack/react-table";
import { format } from "date-fns";
import {
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  useCallback,
} from "react";

import type { DataGridStore } from "~/components/data/grid/hooks/_store";
import {
  DOMAIN_REGEX,
  ISO_DATE_REGEX,
  NON_NAVIGABLE_COLUMN_IDS,
  TRUTHY_BOOLEANS,
  VALID_BOOLEANS,
} from "~/components/data/grid/hooks/_store";
import type { CellPosition, CellUpdate } from "~/components/data/grid/types";
import {
  getCellKey,
  getEmptyCellValue,
  isFileCellData,
  matchSelectOption,
  parseCellKey,
  parseTsv,
} from "~/components/data/grid/utils";
import type { DataGridFeatures } from "~/components/data/shared/features";

import { toast } from "~/ui/toast-helpers";

import { ISO_DATE_FORMAT } from "~/constants/dates";

import logger from "~/utils/logger";

interface UseDataGridClipboardParams<TData extends RowData> {
  dataGridRef: RefObject<HTMLDivElement | null>;
  navigableColumnIds: string[];
  onDataUpdate: (updates: CellUpdate | CellUpdate[]) => void;
  propsRef: RefObject<{
    data: readonly TData[];
    onPaste?: (updates: CellUpdate[]) => void | Promise<void>;
    onRowAdd?: (
      event?: ReactMouseEvent<HTMLDivElement>
    ) => Partial<CellPosition> | Promise<Partial<CellPosition> | null> | null;
    onRowsAdd?: (count: number) => void | Promise<void>;
    readOnly?: boolean;
  }>;
  restoreFocus: (element: HTMLDivElement | null) => void;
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

export function useDataGridClipboard<TData extends RowData>({
  dataGridRef,
  navigableColumnIds,
  onDataUpdate,
  propsRef,
  restoreFocus,
  selectRange,
  store,
  tableRef,
}: UseDataGridClipboardParams<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const serializeCellsToTsv = useCallback(() => {
    const currentState = store.getState();

    let selectedCellsArray: string[];
    if (currentState.selectionState.selectedCells.size) {
      selectedCellsArray = Array.from(
        currentState.selectionState.selectedCells
      );
    } else {
      if (!currentState.focusedCell) return null;
      const focusedCellKey = getCellKey(
        currentState.focusedCell.rowIndex,
        currentState.focusedCell.columnId
      );
      selectedCellsArray = [focusedCellKey];
    }

    const currentTable = tableRef.current;
    const rows = currentTable?.getRowModel().rows;
    if (!rows) return null;

    const selectedColumnIds: string[] = [];
    const seenColumnIds = new Set<string>();
    const cellData = new Map<string, string>();
    const rowIndices = new Set<number>();
    const rowCellMaps = new Map<
      number,
      Map<
        string,
        ReturnType<Row<DataGridFeatures, TData>["getVisibleCells"]>[number]
      >
    >();
    const navigableCells: string[] = [];

    for (const cellKey of selectedCellsArray) {
      const { rowIndex, columnId } = parseCellKey(cellKey);

      if (columnId && NON_NAVIGABLE_COLUMN_IDS.has(columnId)) {
        continue;
      }

      navigableCells.push(cellKey);

      if (columnId && !seenColumnIds.has(columnId)) {
        seenColumnIds.add(columnId);
        selectedColumnIds.push(columnId);
      }

      rowIndices.add(rowIndex);

      const row = rows[rowIndex];
      if (row) {
        let cellMap = rowCellMaps.get(rowIndex);
        if (!cellMap) {
          cellMap = new Map(row.getVisibleCells().map((c) => [c.column.id, c]));
          rowCellMaps.set(rowIndex, cellMap);
        }
        const cell = cellMap.get(columnId);
        if (cell) {
          const value = cell.getValue();
          const cellVariant = cell.column.columnDef?.meta?.cell?.variant;

          let serializedValue = "";
          if (cellVariant === "file" || cellVariant === "multi-select") {
            serializedValue = value ? JSON.stringify(value) : "";
          } else if (value instanceof Date) {
            serializedValue = value.toISOString();
          } else {
            serializedValue = String(value ?? "");
          }

          cellData.set(cellKey, serializedValue);
        }
      }
    }

    // Pre-index selectedColumnIds for O(1) lookups (was O(n) per cell via indexOf).
    const colIndexById = new Map<string, number>();
    for (let i = 0; i < selectedColumnIds.length; i++) {
      const id = selectedColumnIds[i];
      if (id !== undefined) colIndexById.set(id, i);
    }

    const colIndices = new Set<number>();
    for (const cellKey of navigableCells) {
      const { columnId } = parseCellKey(cellKey);
      const colIndex = colIndexById.get(columnId);
      if (colIndex !== undefined) {
        colIndices.add(colIndex);
      }
    }

    const sortedRowIndices = Array.from(rowIndices).sort((a, b) => a - b);
    const sortedColIndices = Array.from(colIndices).sort((a, b) => a - b);
    const sortedColumnIds = sortedColIndices.map((i) => selectedColumnIds[i]);

    const tsvData = sortedRowIndices
      .map((rowIndex) =>
        sortedColumnIds
          .map((columnId) => {
            const cellKey = `${rowIndex}:${columnId}`;
            return cellData.get(cellKey) ?? "";
          })
          .join("\t")
      )
      .join("\n");

    return { selectedCellsArray: navigableCells, tsvData };
  }, [store, tableRef]);

  const onCellsCopy = useCallback(async () => {
    const result = serializeCellsToTsv();
    if (!result) return;

    const { tsvData, selectedCellsArray } = result;

    try {
      await navigator.clipboard.writeText(tsvData);

      const currentState = store.getState();
      if (currentState.cutCells.size > 0) {
        store.setState("cutCells", new Set());
      }

      toast.success(
        `${selectedCellsArray.length} cell${
          selectedCellsArray.length === 1 ? "" : "s"
        } copied`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to copy to clipboard"
      );
    }
  }, [store, serializeCellsToTsv]);

  const onCellsCut = useCallback(async () => {
    if (propsRef.current.readOnly) return;

    const result = serializeCellsToTsv();
    if (!result) return;

    const { tsvData, selectedCellsArray } = result;

    try {
      await navigator.clipboard.writeText(tsvData);

      store.setState("cutCells", new Set(selectedCellsArray));

      toast.success(
        `${selectedCellsArray.length} cell${
          selectedCellsArray.length === 1 ? "" : "s"
        } cut`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to cut to clipboard"
      );
    }
  }, [store, propsRef, serializeCellsToTsv]);

  const onCellsPaste = useCallback(
    async (expandRows = false) => {
      if (propsRef.current.readOnly) return;

      const currentState = store.getState();
      if (!currentState.focusedCell) return;

      const currentTable = tableRef.current;
      const rows = currentTable?.getRowModel().rows;
      if (!rows) return;

      try {
        let clipboardText = currentState.pasteDialog.clipboardText;

        if (!clipboardText) {
          clipboardText = await navigator.clipboard.readText();
          if (!clipboardText) return;
        }

        const pastedData = parseTsv(clipboardText, navigableColumnIds.length);

        const startRowIndex = currentState.focusedCell.rowIndex;
        const startColIndex = navigableColumnIds.indexOf(
          currentState.focusedCell.columnId
        );

        if (startColIndex === -1) return;

        const rowCount = rows.length;
        const rowsNeeded = startRowIndex + pastedData.length - rowCount;

        if (
          rowsNeeded > 0 &&
          !expandRows &&
          propsRef.current.onRowAdd &&
          !currentState.pasteDialog.clipboardText
        ) {
          store.setState("pasteDialog", {
            clipboardText,
            open: true,
            rowsNeeded,
          });
          return;
        }

        if (expandRows && rowsNeeded > 0) {
          const expectedRowCount = rowCount + rowsNeeded;

          if (propsRef.current.onRowsAdd) {
            await propsRef.current.onRowsAdd(rowsNeeded);
          } else if (propsRef.current.onRowAdd) {
            const onRowAdd = propsRef.current.onRowAdd;
            // Parallelise row-add calls; consumers may serialise internally if
            // they need ordering, but the default contract doesn't require it.
            await Promise.all(
              Array.from({ length: rowsNeeded }, () => onRowAdd())
            );
          }

          // Wait briefly for the table model to reflect added rows. Bounded at
          // 500ms (10×50) — was 5000ms (50×100), which froze the UI on large
          // pastes when the consumer's state update was slow or skipped.
          let attempts = 0;
          const maxAttempts = 10;
          let currentTableRowCount =
            tableRef.current?.getRowModel().rows.length ?? 0;

          while (
            currentTableRowCount < expectedRowCount &&
            attempts < maxAttempts
          ) {
            await new Promise((resolve) => setTimeout(resolve, 50));
            currentTableRowCount =
              tableRef.current?.getRowModel().rows.length ?? 0;
            attempts++;
          }

          if (currentTableRowCount < expectedRowCount) {
            const missing = expectedRowCount - currentTableRowCount;
            logger.warn(
              `[data-grid] Paste expanded ${currentTableRowCount}/${expectedRowCount} rows within 500ms; ${missing} row(s) of pasted data dropped.`
            );
            toast.warning(
              `Paste truncated — ${missing} row${missing === 1 ? "" : "s"} did not load in time.`
            );
          }
        }

        const updates: CellUpdate[] = [];
        const tableColumns = currentTable?.getAllColumns() ?? [];
        let cellsUpdated = 0;
        let endRowIndex = startRowIndex;
        let endColIndex = startColIndex;

        const updatedTable = tableRef.current;
        const updatedRows = updatedTable?.getRowModel().rows;
        const currentRowCount = updatedRows?.length ?? 0;

        let cellsSkipped = 0;

        const columnMap = new Map(tableColumns.map((c) => [c.id, c]));

        for (
          let pasteRowIdx = 0;
          pasteRowIdx < pastedData.length;
          pasteRowIdx++
        ) {
          const pasteRow = pastedData[pasteRowIdx];
          if (!pasteRow) continue;

          const targetRowIndex = startRowIndex + pasteRowIdx;
          if (targetRowIndex >= currentRowCount) break;

          for (
            let pasteColIdx = 0;
            pasteColIdx < pasteRow.length;
            pasteColIdx++
          ) {
            const targetColIndex = startColIndex + pasteColIdx;
            if (targetColIndex >= navigableColumnIds.length) break;

            const targetColumnId = navigableColumnIds[targetColIndex];
            if (!targetColumnId) continue;

            const pastedValue = pasteRow[pasteColIdx] ?? "";
            const column = columnMap.get(targetColumnId);
            const cellOpts = column?.columnDef?.meta?.cell;
            const cellVariant = cellOpts?.variant;

            let processedValue: unknown = pastedValue;
            let shouldSkip = false;

            switch (cellVariant) {
              case "number": {
                if (pastedValue) {
                  const num = Number.parseFloat(pastedValue);
                  if (Number.isNaN(num)) shouldSkip = true;
                  else processedValue = num;
                } else {
                  processedValue = null;
                }
                break;
              }

              case "checkbox": {
                if (pastedValue) {
                  const lower = pastedValue.toLowerCase();
                  if (VALID_BOOLEANS.has(lower)) {
                    processedValue = TRUTHY_BOOLEANS.has(lower);
                  } else {
                    shouldSkip = true;
                  }
                } else {
                  processedValue = false;
                }
                break;
              }

              case "date": {
                if (pastedValue) {
                  const date = new Date(pastedValue);
                  if (Number.isNaN(date.getTime())) shouldSkip = true;
                  else processedValue = date;
                } else {
                  processedValue = null;
                }
                break;
              }

              case "select": {
                const options = cellOpts?.options ?? [];
                if (pastedValue) {
                  const matched = matchSelectOption(pastedValue, options);
                  if (matched) processedValue = matched;
                  else shouldSkip = true;
                } else {
                  processedValue = "";
                }
                break;
              }

              case "multi-select": {
                const options = cellOpts?.options ?? [];
                let values: string[] = [];
                try {
                  const parsed = JSON.parse(pastedValue);
                  if (Array.isArray(parsed)) {
                    values = parsed.filter(
                      (v): v is string => typeof v === "string"
                    );
                  }
                } catch {
                  values = pastedValue
                    ? pastedValue.split(",").map((v) => v.trim())
                    : [];
                }

                const validated = values
                  .map((v) => matchSelectOption(v, options))
                  .filter(Boolean) as string[];

                if (values.length > 0 && validated.length === 0) {
                  shouldSkip = true;
                } else {
                  processedValue = validated;
                }
                break;
              }

              case "file": {
                if (pastedValue) {
                  try {
                    const parsed = JSON.parse(pastedValue);
                    if (Array.isArray(parsed)) {
                      const validFiles = parsed.filter(isFileCellData);
                      if (parsed.length > 0 && validFiles.length === 0) {
                        shouldSkip = true;
                      } else {
                        processedValue = validFiles;
                      }
                    } else {
                      shouldSkip = true;
                    }
                  } catch {
                    shouldSkip = true;
                  }
                } else {
                  processedValue = [];
                }
                break;
              }

              case "url": {
                if (pastedValue) {
                  const firstChar = pastedValue[0];
                  if (firstChar === "[" || firstChar === "{") {
                    shouldSkip = true;
                  } else if (
                    URL.canParse(pastedValue) ||
                    DOMAIN_REGEX.test(pastedValue)
                  ) {
                    processedValue = pastedValue;
                  } else {
                    shouldSkip = true;
                  }
                } else {
                  processedValue = "";
                }
                break;
              }

              default: {
                if (!pastedValue) {
                  processedValue = "";
                  break;
                }

                if (ISO_DATE_REGEX.test(pastedValue)) {
                  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
                    pastedValue
                  );
                  const date = dateOnlyMatch
                    ? new Date(
                        Number(dateOnlyMatch[1]),
                        Number(dateOnlyMatch[2]) - 1,
                        Number(dateOnlyMatch[3])
                      )
                    : new Date(pastedValue);

                  if (!Number.isNaN(date.getTime())) {
                    processedValue = format(date, ISO_DATE_FORMAT);
                    break;
                  }
                }

                const firstChar = pastedValue[0];
                if (
                  firstChar === "[" ||
                  firstChar === "{" ||
                  firstChar === "t" ||
                  firstChar === "f"
                ) {
                  try {
                    const parsed = JSON.parse(pastedValue);

                    if (Array.isArray(parsed)) {
                      if (parsed.length > 0 && parsed.every(isFileCellData)) {
                        processedValue = parsed.map((f) => f.name).join(", ");
                      } else if (parsed.every((v) => typeof v === "string")) {
                        processedValue = (parsed as string[]).join(", ");
                      }
                    } else if (typeof parsed === "boolean") {
                      processedValue = parsed ? "Checked" : "Unchecked";
                    }
                  } catch {
                    const lower = pastedValue.toLowerCase();
                    if (lower === "true" || lower === "false") {
                      processedValue =
                        lower === "true" ? "Checked" : "Unchecked";
                    }
                  }
                }
              }
            }

            if (shouldSkip) {
              cellsSkipped++;
              endRowIndex = Math.max(endRowIndex, targetRowIndex);
              endColIndex = Math.max(endColIndex, targetColIndex);
              continue;
            }

            updates.push({
              columnId: targetColumnId,
              rowIndex: targetRowIndex,
              value: processedValue,
            });
            cellsUpdated++;

            endRowIndex = Math.max(endRowIndex, targetRowIndex);
            endColIndex = Math.max(endColIndex, targetColIndex);
          }
        }

        if (updates.length > 0) {
          const allUpdates = [...updates];

          if (currentState.cutCells.size > 0) {
            // Reuse `columnMap` built earlier in this closure (line ~306) instead
            // of rebuilding the same id→column index.
            for (const cellKey of currentState.cutCells) {
              const { rowIndex, columnId } = parseCellKey(cellKey);
              const column = columnMap.get(columnId);
              const cellVariant = column?.columnDef?.meta?.cell?.variant;
              const emptyValue = getEmptyCellValue(cellVariant);
              allUpdates.push({ columnId, rowIndex, value: emptyValue });
            }

            store.setState("cutCells", new Set());
          }

          if (propsRef.current.onPaste) {
            await propsRef.current.onPaste(allUpdates);
          } else {
            onDataUpdate(allUpdates);
          }

          if (cellsSkipped > 0) {
            toast.success(
              `${cellsUpdated} cell${
                cellsUpdated === 1 ? "" : "s"
              } pasted, ${cellsSkipped} skipped`
            );
          } else {
            toast.success(
              `${cellsUpdated} cell${cellsUpdated === 1 ? "" : "s"} pasted`
            );
          }

          const endColumnId = navigableColumnIds[endColIndex];
          if (endColumnId) {
            selectRange(
              {
                columnId: currentState.focusedCell.columnId,
                rowIndex: startRowIndex,
              },
              { columnId: endColumnId, rowIndex: endRowIndex }
            );
          }

          restoreFocus(dataGridRef.current);
        } else if (cellsSkipped > 0) {
          toast.error(
            `${cellsSkipped} cell${
              cellsSkipped === 1 ? "" : "s"
            } skipped pasting for invalid data`
          );
        }

        if (currentState.pasteDialog.open) {
          store.setState("pasteDialog", {
            clipboardText: "",
            open: false,
            rowsNeeded: 0,
          });
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to paste. Please try again."
        );
      }
    },
    [
      store,
      navigableColumnIds,
      propsRef,
      onDataUpdate,
      selectRange,
      restoreFocus,
      tableRef,
      dataGridRef,
    ]
  );

  const onPasteDialogOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        store.setState("pasteDialog", {
          clipboardText: "",
          open: false,
          rowsNeeded: 0,
        });
      }
    },
    [store]
  );

  return {
    onCellsCopy,
    onCellsCut,
    onCellsPaste,
    onPasteDialogOpenChange,
    serializeCellsToTsv,
  };
}
