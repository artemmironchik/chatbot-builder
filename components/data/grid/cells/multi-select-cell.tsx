"use client";
import type { RowData } from "@tanstack/react-table";
import { CheckIcon, XIcon } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import { DataGridCellWrapper } from "~/components/data/grid/cell-wrapper";
import type { DataGridCellProps } from "~/components/data/grid/types";
import { getCellKey, getLineCount } from "~/components/data/grid/utils";

import { Badge } from "~/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "~/ui/command";
import { Popover, PopoverAnchor, PopoverContent } from "~/ui/popover";

import { useBadgeOverflow } from "~/hooks/use-badge-overflow";

import { cn } from "~/lib/cn";

export function MultiSelectCell<TData extends RowData>({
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

  const cellValue = useMemo(() => {
    const value = cell.getValue() as string[];
    return value ?? [];
  }, [cell]);

  const cellKey = getCellKey(rowIndex, columnId);
  const prevCellKeyRef = useRef(cellKey);

  const [selectedValues, setSelectedValues] = useState<string[]>(cellValue);
  const [searchValue, setSearchValue] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cellOpts = cell.column.columnDef.meta?.cell;
  const options = useMemo(
    () => (cellOpts?.variant === "multi-select" ? cellOpts.options : []),
    [cellOpts]
  );
  const optionByValue = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options]
  );
  const sideOffset = -(containerRef.current?.clientHeight ?? 0);

  const prevCellValueRef = useRef(cellValue);
  if (cellValue !== prevCellValueRef.current) {
    prevCellValueRef.current = cellValue;
    setSelectedValues(cellValue);
  }

  if (prevCellKeyRef.current !== cellKey) {
    prevCellKeyRef.current = cellKey;
    setSearchValue("");
  }

  const onValueChange = useCallback(
    (value: string) => {
      if (readOnly) return;
      let newValues: string[] = [];
      setSelectedValues((curr) => {
        newValues = curr.includes(value)
          ? curr.filter((v) => v !== value)
          : [...curr, value];
        return newValues;
      });
      queueMicrotask(() => {
        tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: newValues });
        inputRef.current?.focus();
      });
      setSearchValue("");
    },
    [tableMeta, rowIndex, columnId, readOnly]
  );

  const removeValue = useCallback(
    (valueToRemove: string, event?: ReactMouseEvent) => {
      if (readOnly) return;
      event?.stopPropagation();
      event?.preventDefault();
      let newValues: string[] = [];
      setSelectedValues((curr) => {
        newValues = curr.filter((v) => v !== valueToRemove);
        return newValues;
      });
      queueMicrotask(() => {
        tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: newValues });
        inputRef.current?.focus();
      });
    },
    [tableMeta, rowIndex, columnId, readOnly]
  );

  const clearAll = useCallback(() => {
    if (readOnly) return;
    setSelectedValues([]);
    tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: [] });
    queueMicrotask(() => inputRef.current?.focus());
  }, [tableMeta, rowIndex, columnId, readOnly]);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open && !readOnly) {
        tableMeta?.onCellEditingStart?.(rowIndex, columnId);
      } else {
        setSearchValue("");
        tableMeta?.onCellEditingStop?.();
      }
    },
    [tableMeta, rowIndex, columnId, readOnly]
  );

  const onWrapperKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (isEditing && event.key === "Escape") {
        event.preventDefault();
        setSelectedValues(cellValue);
        setSearchValue("");
        tableMeta?.onCellEditingStop?.();
      } else if (isFocused && event.key === "Tab") {
        event.preventDefault();
        setSearchValue("");
        tableMeta?.onCellEditingStop?.({
          direction: event.shiftKey ? "left" : "right",
        });
      }
    },
    [isEditing, isFocused, cellValue, tableMeta]
  );

  const onInputKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Backspace" && searchValue === "") {
        event.preventDefault();
        let newValues: string[] | null = null;
        setSelectedValues((curr) => {
          if (curr.length === 0) return curr;
          newValues = curr.slice(0, -1);
          return newValues;
        });
        queueMicrotask(() => {
          if (newValues !== null) {
            tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: newValues });
          }
          inputRef.current?.focus();
        });
      }
      if (event.key === "Escape") {
        event.stopPropagation();
      }
    },
    [searchValue, tableMeta, rowIndex, columnId]
  );

  const displayLabels = selectedValues
    .map((val) => {
      const label = optionByValue.get(val)?.label;
      return label == null ? val : String(label);
    })
    .filter(Boolean);

  const selectedValuesSet = useMemo(
    () => new Set(selectedValues),
    [selectedValues]
  );

  const lineCount = getLineCount(rowHeight);

  const { visibleItems: visibleLabels, hiddenCount: hiddenBadgeCount } =
    useBadgeOverflow({
      containerRef,
      getLabel: (label) => label,
      items: displayLabels,
      lineCount,
    });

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
        <Popover onOpenChange={onOpenChange} open={isEditing}>
          <PopoverAnchor render={<div className="absolute inset-0" />} />
          <PopoverContent
            align="start"
            className="w-75 rounded-none p-0"
            data-grid-cell-editor=""
            initialFocus={inputRef}
            sideOffset={sideOffset}
          >
            <div className="**:data-[slot=command-input-wrapper]:h-auto **:data-[slot=command-input-wrapper]:border-none **:data-[slot=command-input-wrapper]:p-0 [&_[data-slot=command-input-wrapper]_svg]:hidden">
              <Command items={options} onValueChange={setSearchValue}>
                <div className="flex min-h-9 flex-wrap items-center gap-1 border-b px-3 py-1.5">
                  {selectedValues.map((value) => {
                    const label = optionByValue.get(value)?.label ?? value;

                    return (
                      <Badge key={value} variant="secondary">
                        {label}
                        <button
                          onClick={(event) => removeValue(value, event)}
                          onPointerDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                          }}
                          type="button"
                        >
                          <XIcon />
                        </button>
                      </Badge>
                    );
                  })}
                  <CommandInput
                    className="h-auto flex-1 p-0"
                    onKeyDown={onInputKeyDown}
                    placeholder="Search..."
                    ref={inputRef}
                    value={searchValue}
                  />
                </div>
                <CommandList className="max-h-full">
                  <CommandEmpty>No options found.</CommandEmpty>
                  <CommandGroup className="max-h-75 scroll-py-1 overflow-y-auto overflow-x-hidden">
                    {options.map((option) => {
                      const isSelected = selectedValuesSet.has(option.value);

                      return (
                        <CommandItem
                          key={option.value}
                          onSelect={() => onValueChange(option.value)}
                          value={option.label}
                        >
                          <div
                            className={cn(
                              "flex size-4 items-center justify-center rounded-sm border border-primary",
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "opacity-50 [&_svg]:invisible"
                            )}
                          >
                            <CheckIcon className="size-3" />
                          </div>
                          <span>{option.label}</span>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                  {selectedValues.length > 0 && (
                    <>
                      <CommandSeparator />
                      <CommandGroup>
                        <CommandItem
                          className="justify-center text-muted-foreground"
                          onSelect={clearAll}
                        >
                          Clear all
                        </CommandItem>
                      </CommandGroup>
                    </>
                  )}
                </CommandList>
              </Command>
            </div>
          </PopoverContent>
        </Popover>
      ) : null}
      {displayLabels.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1 overflow-hidden">
          {visibleLabels.map((label, index) => (
            <Badge key={selectedValues[index]} variant="secondary">
              {label}
            </Badge>
          ))}
          {hiddenBadgeCount > 0 && (
            <Badge variant="outline">+{hiddenBadgeCount}</Badge>
          )}
        </div>
      ) : null}
    </DataGridCellWrapper>
  );
}
