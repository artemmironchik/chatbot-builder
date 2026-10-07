"use client";
import type { RowData } from "@tanstack/react-table";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useCallback,
} from "react";

import type { DataGridCellProps } from "~/components/data/grid/types";

interface UseTextCellKeyDownParams<TData extends RowData> {
  cellRef: RefObject<HTMLDivElement | null>;
  columnId: string;
  /** Value to restore on Escape (e.g. `initialValue` vs `initialValue ?? ""`). */
  escapeResetValue: string;
  /** Transform the raw textContent into the comparable current value. */
  getCurrentValue: (textContent: string) => string;
  /** Map the current value into the payload sent via onDataUpdate. */
  getValueToSend: (currentValue: string) => unknown;
  /** When true, gate onDataUpdate inside editing branch on `!readOnly`. */
  guardEditingUpdateWithReadOnly: boolean;
  /** When true, gate the typing pre-fill branch on `!readOnly`. */
  guardTypingWithReadOnly: boolean;
  initialValue: string;
  isEditing: boolean;
  isFocused: boolean;
  readOnly: boolean | undefined;
  rowIndex: number;
  setValue: (value: string) => void;
  tableMeta: DataGridCellProps<TData>["tableMeta"];
}

export function useTextCellKeyDown<TData extends RowData>({
  cellRef,
  setValue,
  initialValue,
  tableMeta,
  rowIndex,
  columnId,
  isEditing,
  isFocused,
  readOnly,
  getCurrentValue,
  getValueToSend,
  escapeResetValue,
  guardEditingUpdateWithReadOnly,
  guardTypingWithReadOnly,
}: UseTextCellKeyDownParams<TData>) {
  return useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (isEditing) {
        if (event.key === "Enter") {
          event.preventDefault();
          const currentValue = getCurrentValue(
            cellRef.current?.textContent ?? ""
          );
          const shouldUpdate = guardEditingUpdateWithReadOnly
            ? !readOnly && currentValue !== initialValue
            : currentValue !== initialValue;
          if (shouldUpdate) {
            tableMeta?.onDataUpdate?.({
              columnId,
              rowIndex,
              value: getValueToSend(currentValue),
            });
          }
          tableMeta?.onCellEditingStop?.({ moveToNextRow: true });
        } else if (event.key === "Tab") {
          event.preventDefault();
          const currentValue = getCurrentValue(
            cellRef.current?.textContent ?? ""
          );
          const shouldUpdate = guardEditingUpdateWithReadOnly
            ? !readOnly && currentValue !== initialValue
            : currentValue !== initialValue;
          if (shouldUpdate) {
            tableMeta?.onDataUpdate?.({
              columnId,
              rowIndex,
              value: getValueToSend(currentValue),
            });
          }
          tableMeta?.onCellEditingStop?.({
            direction: event.shiftKey ? "left" : "right",
          });
        } else if (event.key === "Escape") {
          event.preventDefault();
          setValue(escapeResetValue);
          cellRef.current?.blur();
        }
      } else if (
        isFocused &&
        (guardTypingWithReadOnly ? !readOnly : true) &&
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey
      ) {
        // Handle typing to pre-fill the value when editing starts
        setValue(event.key);

        queueMicrotask(() => {
          if (cellRef.current && cellRef.current.contentEditable === "true") {
            cellRef.current.textContent = event.key;
            const range = document.createRange();
            const selection = window.getSelection();
            range.selectNodeContents(cellRef.current);
            range.collapse(false);
            selection?.removeAllRanges();
            selection?.addRange(range);
          }
        });
      }
    },
    [
      cellRef,
      setValue,
      isEditing,
      isFocused,
      initialValue,
      tableMeta,
      rowIndex,
      columnId,
      readOnly,
      getCurrentValue,
      getValueToSend,
      escapeResetValue,
      guardEditingUpdateWithReadOnly,
      guardTypingWithReadOnly,
    ]
  );
}
