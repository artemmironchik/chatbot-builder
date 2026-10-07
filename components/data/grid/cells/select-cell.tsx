"use client";
import type { RowData } from "@tanstack/react-table";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import { DataGridCellWrapper } from "~/components/data/grid/cell-wrapper";
import type { DataGridCellProps } from "~/components/data/grid/types";

import { Badge } from "~/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";

export function SelectCell<TData extends RowData>({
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
  const [value, setValue] = useState(initialValue);
  const containerRef = useRef<HTMLDivElement>(null);
  const cellOpts = cell.column.columnDef.meta?.cell;
  const options = useMemo(
    () => (cellOpts?.variant === "select" ? cellOpts.options : []),
    [cellOpts]
  );
  const optionByValue = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options]
  );

  const prevInitialValueRef = useRef(initialValue);
  if (initialValue !== prevInitialValueRef.current) {
    prevInitialValueRef.current = initialValue;
    setValue(initialValue);
  }

  const onValueChange = useCallback(
    (newValue: string | null) => {
      if (readOnly) return;
      if (newValue == null) return;
      setValue(newValue);
      tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: newValue });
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

  const displayLabel = optionByValue.get(value)?.label ?? value;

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
      {isEditing ? (
        <Select
          items={options}
          onOpenChange={onOpenChange}
          onValueChange={onValueChange}
          open={isEditing}
          value={value}
        >
          <SelectTrigger
            className="size-full items-start border-none p-0 shadow-none focus-visible:ring-0 [&_svg]:hidden"
            size="sm"
          >
            {displayLabel ? (
              <Badge variant="secondary">
                <SelectValue />
              </Badge>
            ) : (
              <SelectValue />
            )}
          </SelectTrigger>
          <SelectContent
            // compensate for the wrapper padding
            align="start"
            alignOffset={-8}
            className="min-w-[calc(var(--anchor-width)+--spacing(4))]"
            data-grid-cell-editor=""
            sideOffset={-8}
          >
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : displayLabel ? (
        <Badge variant="secondary">{displayLabel}</Badge>
      ) : null}
    </DataGridCellWrapper>
  );
}
