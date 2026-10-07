"use client";
import type { RowData } from "@tanstack/react-table";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useRef,
  useState,
} from "react";

import { DataGridCellWrapper } from "~/components/data/grid/cell-wrapper";
import type { DataGridCellProps } from "~/components/data/grid/types";

import { Checkbox } from "~/ui/checkbox";

export function CheckboxCell<TData extends RowData>({
  cell,
  tableMeta,
  rowIndex,
  columnId,
  rowHeight,
  isFocused,
  isSelected,
  isSearchMatch,
  isActiveSearchMatch,
  readOnly,
}: Omit<DataGridCellProps<TData>, "isEditing">) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const initialValue = cell.getValue() as boolean;
  const [value, setValue] = useState(Boolean(initialValue));
  const containerRef = useRef<HTMLDivElement>(null);

  const prevInitialValueRef = useRef(initialValue);
  if (initialValue !== prevInitialValueRef.current) {
    prevInitialValueRef.current = initialValue;
    setValue(Boolean(initialValue));
  }

  const onCheckedChange = useCallback(
    (checked: boolean) => {
      if (readOnly) return;
      setValue(checked);
      tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: checked });
    },
    [tableMeta, rowIndex, columnId, readOnly]
  );

  const onWrapperKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (
        isFocused &&
        !readOnly &&
        (event.key === " " || event.key === "Enter")
      ) {
        event.preventDefault();
        event.stopPropagation();
        onCheckedChange(!value);
      } else if (isFocused && event.key === "Tab") {
        event.preventDefault();
        tableMeta?.onCellEditingStop?.({
          direction: event.shiftKey ? "left" : "right",
        });
      }
    },
    [isFocused, value, onCheckedChange, tableMeta, readOnly]
  );

  const onWrapperClick = useCallback(
    (event: ReactMouseEvent) => {
      if (isFocused && !readOnly) {
        event.preventDefault();
        event.stopPropagation();
        onCheckedChange(!value);
      }
    },
    [isFocused, value, onCheckedChange, readOnly]
  );

  const onCheckboxClick = useCallback((event: ReactMouseEvent) => {
    event.stopPropagation();
  }, []);

  const onCheckboxMouseDown = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      event.stopPropagation();
    },
    []
  );

  const onCheckboxDoubleClick = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      event.stopPropagation();
    },
    []
  );

  return (
    <DataGridCellWrapper<TData>
      cell={cell}
      className="flex size-full justify-center"
      columnId={columnId}
      isActiveSearchMatch={isActiveSearchMatch}
      isEditing={false}
      isFocused={isFocused}
      isSearchMatch={isSearchMatch}
      isSelected={isSelected}
      onClick={onWrapperClick}
      onKeyDown={onWrapperKeyDown}
      readOnly={readOnly}
      ref={containerRef}
      rowHeight={rowHeight}
      rowIndex={rowIndex}
      tableMeta={tableMeta}
    >
      <Checkbox
        checked={value}
        className="border-primary"
        disabled={readOnly}
        onCheckedChange={onCheckedChange}
        onClick={onCheckboxClick}
        onDoubleClick={onCheckboxDoubleClick}
        onMouseDown={onCheckboxMouseDown}
      />
    </DataGridCellWrapper>
  );
}
