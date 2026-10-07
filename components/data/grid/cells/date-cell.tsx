"use client";
import type { RowData } from "@tanstack/react-table";
import { format } from "date-fns";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useRef,
  useState,
} from "react";

import { DataGridCellWrapper } from "~/components/data/grid/cell-wrapper";
import type { DataGridCellProps } from "~/components/data/grid/types";
import { parseLocalDate } from "~/components/data/grid/utils";

import { Calendar } from "~/ui/calendar";
import { Popover, PopoverAnchor, PopoverContent } from "~/ui/popover";

import { DATE_FORMAT, ISO_DATE_FORMAT } from "~/constants/dates";

export function DateCell<TData extends RowData>({
  cell,
  tableMeta,
  rowIndex,
  columnId,
  rowHeight,
  isFocused,
  isEditing,
  isSelected,
  isSearchMatch,
  isActiveSearchMatch,
  readOnly,
}: DataGridCellProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const initialValue = cell.getValue() as string;
  const [value, setValue] = useState(initialValue ?? "");
  const containerRef = useRef<HTMLDivElement>(null);

  const prevInitialValueRef = useRef(initialValue);
  if (initialValue !== prevInitialValueRef.current) {
    prevInitialValueRef.current = initialValue;
    setValue(initialValue ?? "");
  }

  // Parse date as local time to avoid timezone shifts
  const selectedDate = value ? (parseLocalDate(value) ?? undefined) : undefined;

  const onDateSelect = useCallback(
    (date: Date | undefined) => {
      if (!date || readOnly) return;

      // Serialize as YYYY-MM-DD using local date components (timezone-safe).
      const formattedDate = format(date, ISO_DATE_FORMAT);
      setValue(formattedDate);
      tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: formattedDate });
      tableMeta?.onCellEditingStop?.();
    },
    [tableMeta, rowIndex, columnId, readOnly]
  );

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open && !readOnly) {
        tableMeta?.onCellEditingStart?.(rowIndex, columnId);
      } else {
        tableMeta?.onCellEditingStop?.();
      }
    },
    [tableMeta, rowIndex, columnId, readOnly]
  );

  const onWrapperKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (isEditing && event.key === "Escape") {
        event.preventDefault();
        setValue(initialValue);
        tableMeta?.onCellEditingStop?.();
      } else if (isFocused && event.key === "Tab") {
        event.preventDefault();
        tableMeta?.onCellEditingStop?.({
          direction: event.shiftKey ? "left" : "right",
        });
      }
    },
    [isEditing, isFocused, initialValue, tableMeta]
  );

  // Display: parse the stored YYYY-MM-DD string and format it; fall back to
  // the raw value if parsing fails (e.g. mid-edit user input).
  const displayValue = value
    ? selectedDate
      ? format(selectedDate, DATE_FORMAT)
      : value
    : "";

  return (
    <DataGridCellWrapper<TData>
      cell={cell}
      columnId={columnId}
      isActiveSearchMatch={isActiveSearchMatch}
      isEditing={isEditing}
      isFocused={isFocused}
      isSearchMatch={isSearchMatch}
      isSelected={isSelected}
      onKeyDown={onWrapperKeyDown}
      readOnly={readOnly}
      ref={containerRef}
      rowHeight={rowHeight}
      rowIndex={rowIndex}
      tableMeta={tableMeta}
    >
      <Popover onOpenChange={onOpenChange} open={isEditing}>
        <PopoverAnchor render={<span data-slot="grid-cell-content" />}>
          {displayValue}
        </PopoverAnchor>
        {isEditing && (
          <PopoverContent
            align="start"
            alignOffset={-8}
            className="w-auto p-0"
            data-grid-cell-editor=""
          >
            <Calendar
              autoFocus
              captionLayout="dropdown"
              defaultMonth={selectedDate ?? new Date()}
              mode="single"
              onSelect={onDateSelect}
              selected={selectedDate}
            />
          </PopoverContent>
        )}
      </Popover>
    </DataGridCellWrapper>
  );
}
