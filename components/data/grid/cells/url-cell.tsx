"use client";
import type { RowData } from "@tanstack/react-table";
import {
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { DataGridCellWrapper } from "~/components/data/grid/cell-wrapper";
import { useTextCellKeyDown } from "~/components/data/grid/cells/use-text-cell-key-down";
import type { DataGridCellProps } from "~/components/data/grid/types";
import { getUrlHref } from "~/components/data/grid/utils";

import { toast } from "~/ui/toast-helpers";

import { cn } from "~/lib/cn";

export function UrlCell<TData extends RowData>({
  cell,
  tableMeta,
  rowIndex,
  columnId,
  rowHeight,
  isEditing,
  isFocused,
  isSelected,
  isSearchMatch,
  isActiveSearchMatch,
  readOnly,
}: DataGridCellProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const initialValue = cell.getValue() as string;
  const [value, setValue] = useState(initialValue ?? "");
  const cellRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevIsEditingRef = useRef(false);

  const prevInitialValueRef = useRef(initialValue);
  if (initialValue !== prevInitialValueRef.current) {
    prevInitialValueRef.current = initialValue;
    setValue(initialValue ?? "");
    if (cellRef.current && !isEditing) {
      cellRef.current.textContent = initialValue ?? "";
    }
  }

  const onBlur = useCallback(() => {
    const currentValue = cellRef.current?.textContent?.trim() ?? "";

    if (!readOnly && currentValue !== initialValue) {
      tableMeta?.onDataUpdate?.({
        columnId,
        rowIndex,
        value: currentValue || null,
      });
    }
    tableMeta?.onCellEditingStop?.();
  }, [tableMeta, rowIndex, columnId, initialValue, readOnly]);

  const onInput = useCallback((event: FormEvent<HTMLDivElement>) => {
    const currentValue = event.currentTarget.textContent ?? "";
    setValue(currentValue);
  }, []);

  const onWrapperKeyDown = useTextCellKeyDown<TData>({
    cellRef,
    columnId,
    escapeResetValue: initialValue ?? "",
    getCurrentValue: trimValue,
    getValueToSend: urlValueToSend,
    guardEditingUpdateWithReadOnly: true,
    guardTypingWithReadOnly: true,
    initialValue,
    isEditing,
    isFocused,
    readOnly,
    rowIndex,
    setValue,
    tableMeta,
  });

  const onLinkClick = useCallback(
    (event: ReactMouseEvent<HTMLAnchorElement>) => {
      if (isEditing) {
        event.preventDefault();
        return;
      }

      // Check if URL was rejected due to dangerous protocol or invalid form
      const href = getUrlHref(value);
      if (!href) {
        event.preventDefault();
        toast.error("Invalid URL", {
          description:
            "URL is malformed or uses a non-http(s) protocol (javascript:, data:, file:, protocol-relative //, etc.)",
        });
        return;
      }

      // Stop propagation to prevent grid from interfering with link navigation
      event.stopPropagation();
    },
    [isEditing, value]
  );

  useEffect(() => {
    const wasEditing = prevIsEditingRef.current;
    prevIsEditingRef.current = isEditing;

    if (isEditing && !wasEditing && cellRef.current) {
      cellRef.current.focus();

      if (!cellRef.current.textContent && value) {
        cellRef.current.textContent = value;
      }

      if (cellRef.current.textContent) {
        const range = document.createRange();
        const selection = window.getSelection();
        range.selectNodeContents(cellRef.current);
        range.collapse(false);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  }, [isEditing, value]);

  const displayValue = isEditing ? "" : (value ?? "");
  const urlHref = displayValue ? getUrlHref(displayValue) : "";
  const isDangerousUrl = displayValue && !urlHref;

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
      {!isEditing && displayValue ? (
        <div
          className="size-full overflow-hidden"
          data-slot="grid-cell-content"
        >
          <a
            className={cn(
              // Typography
              "truncate text-primary underline decoration-primary/30 underline-offset-2",
              // Hover state
              "hover:decoration-primary/50",
              // Focused state
              "data-focused:text-foreground data-focused:decoration-foreground/50",
              "data-focused:hover:decoration-foreground/70",
              // Invalid state
              "data-invalid:cursor-not-allowed data-invalid:text-destructive",
              "data-invalid:decoration-destructive/50 data-invalid:hover:decoration-destructive/70"
            )}
            data-focused={isFocused && !isDangerousUrl ? "" : undefined}
            data-invalid={isDangerousUrl ? "" : undefined}
            href={urlHref}
            onClick={onLinkClick}
            rel="noopener noreferrer"
            target="_blank"
          >
            {displayValue}
          </a>
        </div>
      ) : (
        <div
          className={cn("size-full overflow-hidden outline-none", {
            "whitespace-nowrap **:inline **:whitespace-nowrap [&_br]:hidden":
              isEditing,
          })}
          contentEditable={isEditing}
          data-slot="grid-cell-content"
          onBlur={onBlur}
          onInput={onInput}
          ref={cellRef}
          role="textbox"
          suppressContentEditableWarning
          tabIndex={-1}
        >
          {displayValue}
        </div>
      )}
    </DataGridCellWrapper>
  );
}

function trimValue(value: string): string {
  return value.trim();
}

function urlValueToSend(value: string): string | null {
  return value || null;
}
