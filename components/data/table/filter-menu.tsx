"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import type { Column, ReactTable, RowData } from "@tanstack/react-table";
import { BadgeCheckIcon, ListFilterIcon, TextIcon, XIcon } from "lucide-react";
import { useQueryState } from "nuqs";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import type { DataTableFeatures } from "~/components/data/shared/features";
import { getFiltersStateParser } from "~/components/data/shared/parsers";
import type {
  ExtendedColumnFilter,
  FilterOperator,
} from "~/components/data/shared/types";
import { FilterValueInput } from "~/components/data/table/_filter-value-input";
import { useRemoveOnKeyDown } from "~/components/data/table/_use-remove-on-key-down";
import {
  getDefaultFilterOperator,
  getFilterOperators,
} from "~/components/data/table/utils";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import { Calendar } from "~/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/ui/command";
import { Group } from "~/ui/group";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectPrimitive,
  SelectValue,
} from "~/ui/select";

import { useDebouncedCallback } from "~/hooks/use-debounced-callback";

import { generateId } from "~/utils/id";

const DEBOUNCE_MS = 300;
const THROTTLE_MS = 50;
const REMOVE_FILTER_SHORTCUTS = ["backspace", "delete"];

type OpenPanel = "field" | "operator" | "value" | null;

interface DataTableFilterMenuProps<TData extends RowData>
  extends ComponentProps<typeof PopoverContent> {
  debounceMs?: number;
  disabled?: boolean;
  shallow?: boolean;
  table: ReactTable<DataTableFeatures, TData>;
  throttleMs?: number;
}

export function DataTableFilterMenu<TData extends RowData>({
  table,
  debounceMs = DEBOUNCE_MS,
  throttleMs = THROTTLE_MS,
  shallow = true,
  disabled,
  ...props
}: DataTableFilterMenuProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const id = useId();

  // biome-ignore lint/correctness/useExhaustiveDependencies: depend on `table.options.columns` (the consumer-supplied columnDefs ref) — `table` itself churns per render and would defeat the memo.
  const columns = useMemo(
    () => table.getAllColumns().filter((column) => column.getCanFilter()),
    [table.options.columns]
  );
  const fieldItems = useMemo(
    () =>
      columns.map((c) => ({
        label: c.columnDef.meta?.label ?? c.id,
        value: c.id,
      })),
    [columns]
  );

  const [open, setOpen] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState<Column<
    DataTableFeatures,
    TData
  > | null>(null);
  const [inputValue, setInputValue] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onOpenChange = useCallback((open: boolean) => {
    setOpen(open);

    if (!open) {
      setTimeout(() => {
        setSelectedColumn(null);
        setInputValue("");
      }, 100);
    }
  }, []);

  const onInputKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (
        REMOVE_FILTER_SHORTCUTS.includes(event.key.toLowerCase()) &&
        !inputValue &&
        selectedColumn
      ) {
        event.preventDefault();
        setSelectedColumn(null);
      }
    },
    [inputValue, selectedColumn]
  );

  const [filters, setFilters] = useQueryState(
    table.options.meta?.queryKeys?.filters ?? "filters",
    getFiltersStateParser<TData>(columns.map((field) => field.id))
      .withDefault([])
      .withOptions({
        clearOnDefault: true,
        shallow,
        throttleMs,
      })
  );
  const debouncedSetFilters = useDebouncedCallback(setFilters, debounceMs);

  const onFilterAdd = useCallback(
    (column: Column<DataTableFeatures, TData>, value: string) => {
      if (!value.trim() && column.columnDef.meta?.variant !== "boolean") {
        return;
      }

      const filterValue =
        column.columnDef.meta?.variant === "multiSelect" ? [value] : value;

      const newFilter: ExtendedColumnFilter<TData> = {
        filterId: generateId({ length: 8 }),
        id: column.id as Extract<keyof TData, string>,
        operator: getDefaultFilterOperator(
          column.columnDef.meta?.variant ?? "text"
        ),
        value: filterValue,
        variant: column.columnDef.meta?.variant ?? "text",
      };

      debouncedSetFilters([...filters, newFilter]);
      setOpen(false);

      setTimeout(() => {
        setSelectedColumn(null);
        setInputValue("");
      }, 100);
    },
    [filters, debouncedSetFilters]
  );

  const onFilterRemove = useCallback(
    (filterId: string) => {
      const updatedFilters = filters.filter(
        (filter) => filter.filterId !== filterId
      );
      debouncedSetFilters(updatedFilters);
      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    },
    [filters, debouncedSetFilters]
  );

  const onFilterUpdate = useCallback(
    (
      filterId: string,
      updates: Partial<Omit<ExtendedColumnFilter<TData>, "filterId">>
    ) => {
      debouncedSetFilters((prevFilters) => {
        const updatedFilters = prevFilters.map((filter) => {
          if (filter.filterId === filterId) {
            return { ...filter, ...updates } as ExtendedColumnFilter<TData>;
          }
          return filter;
        });
        return updatedFilters;
      });
    },
    [debouncedSetFilters]
  );

  const onFiltersReset = useCallback(() => {
    debouncedSetFilters([]);
  }, [debouncedSetFilters]);

  // Base UI Autocomplete fills its input with the clicked item's value
  // (`fillInputOnItemPress` is hardcoded true). Reset after a step transition so
  // the input is blank for the next step's typing.
  useEffect(() => {
    if (selectedColumn) {
      setInputValue("");
    }
  }, [selectedColumn]);

  // `Mod+Shift+F` is owned by `filter-list.tsx`; using a distinct chord here
  // so both can mount without a silent hotkey hijack.
  useHotkey("Mod+Shift+L", () => setOpen((prev) => !prev), {
    conflictBehavior: "replace",
    ignoreInputs: true,
    preventDefault: true,
  });

  const onTriggerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (
        REMOVE_FILTER_SHORTCUTS.includes(event.key?.toLowerCase() ?? "") &&
        filters.length > 0
      ) {
        event.preventDefault();
        onFilterRemove(filters.at(-1)?.filterId ?? "");
      }
    },
    [filters, onFilterRemove]
  );

  return (
    <div className="flex flex-wrap items-center gap-2" role="list">
      {filters.map((filter) => (
        <DataTableFilterItem
          columns={columns}
          filter={filter}
          filterItemId={`${id}-filter-${filter.filterId}`}
          key={filter.filterId}
          onFilterRemove={onFilterRemove}
          onFilterUpdate={onFilterUpdate}
        />
      ))}
      {filters.length > 0 && (
        <Button
          aria-label="Reset all filters"
          onClick={onFiltersReset}
          size="sm"
          variant="outline"
        >
          <XIcon />
        </Button>
      )}
      <Popover modal="trap-focus" onOpenChange={onOpenChange} open={open}>
        <PopoverTrigger
          render={
            <Button
              aria-label="Open filter command menu"
              disabled={disabled}
              onKeyDown={onTriggerKeyDown}
              ref={triggerRef}
              size="sm"
              variant="outline"
            />
          }
        >
          <ListFilterIcon />
          {filters.length > 0 ? null : "Filter"}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-56 max-w-(--available-width) p-0"
          {...props}
        >
          <Command
            items={fieldItems}
            onValueChange={setInputValue}
            value={inputValue}
          >
            <CommandInput
              onKeyDown={onInputKeyDown}
              placeholder={
                selectedColumn
                  ? (selectedColumn.columnDef.meta?.label ?? selectedColumn.id)
                  : "Search fields..."
              }
              ref={inputRef}
            />
            <CommandList>
              {selectedColumn ? (
                <>
                  {selectedColumn.columnDef.meta?.options && (
                    <CommandEmpty>No options found.</CommandEmpty>
                  )}
                  <FilterValueSelector
                    column={selectedColumn}
                    onSelect={(value) => onFilterAdd(selectedColumn, value)}
                    value={inputValue}
                  />
                </>
              ) : (
                <>
                  <CommandEmpty>No fields found.</CommandEmpty>
                  <CommandGroup>
                    {columns.map((column) => (
                      <CommandItem
                        key={column.id}
                        onClick={() => {
                          setSelectedColumn(column);
                          setInputValue("");
                          requestAnimationFrame(() => {
                            inputRef.current?.focus();
                          });
                        }}
                        value={column.id}
                      >
                        {column.columnDef.meta?.icon && (
                          <column.columnDef.meta.icon />
                        )}
                        <span className="truncate">
                          {column.columnDef.meta?.label ?? column.id}
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

interface DataTableFilterItemProps<TData extends RowData> {
  columns: Column<DataTableFeatures, TData>[];
  filter: ExtendedColumnFilter<TData>;
  filterItemId: string;
  onFilterRemove: (filterId: string) => void;
  onFilterUpdate: (
    filterId: string,
    updates: Partial<Omit<ExtendedColumnFilter<TData>, "filterId">>
  ) => void;
}

function DataTableFilterItem<TData extends RowData>({
  filter,
  filterItemId,
  columns,
  onFilterUpdate,
  onFilterRemove,
}: DataTableFilterItemProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const showFieldSelector = openPanel === "field";
  const showOperatorSelector = openPanel === "operator";
  const showValueSelector = openPanel === "value";

  const column = columns.find((column) => column.id === filter.id);

  const operatorListboxId = `${filterItemId}-operator-listbox`;
  const inputId = `${filterItemId}-input`;

  const columnMeta = column?.columnDef.meta;
  const filterOperators = getFilterOperators(filter.variant);
  const operatorItems = useMemo(
    () => Object.fromEntries(filterOperators.map((op) => [op.value, op.label])),
    [filterOperators]
  );
  const fieldItems = useMemo(
    () =>
      columns.map((c) => ({
        label: c.columnDef.meta?.label ?? c.id,
        value: c.id,
      })),
    [columns]
  );

  const onItemKeyDown = useRemoveOnKeyDown({
    enabled: openPanel === null,
    onRemove: () => onFilterRemove(filter.filterId),
  });

  if (!column) return null;

  return (
    <Group
      id={filterItemId}
      key={filter.filterId}
      onKeyDown={onItemKeyDown}
      role="listitem"
    >
      <Popover
        modal="trap-focus"
        onOpenChange={(open) => setOpenPanel(open ? "field" : null)}
        open={showFieldSelector}
      >
        <PopoverTrigger render={<Button size="sm" variant="outline" />}>
          {columnMeta?.icon && <columnMeta.icon />}
          {columnMeta?.label ?? column.id}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-48 p-0">
          <Command indicator="end" items={fieldItems}>
            <CommandInput placeholder="Search fields..." />
            <CommandList>
              <CommandEmpty>No fields found.</CommandEmpty>
              <CommandGroup>
                {columns.map((column) => (
                  <CommandItem
                    data-selected={column.id === filter.id || undefined}
                    key={column.id}
                    onClick={() => {
                      onFilterUpdate(filter.filterId, {
                        id: column.id as Extract<keyof TData, string>,
                        operator: getDefaultFilterOperator(
                          column.columnDef.meta?.variant ?? "text"
                        ),
                        value: "",
                        variant: column.columnDef.meta?.variant ?? "text",
                      });

                      setOpenPanel(null);
                    }}
                    value={column.id}
                  >
                    {column.columnDef.meta?.icon && (
                      <column.columnDef.meta.icon strokeWidth={1.5} />
                    )}
                    <span className="truncate">
                      {column.columnDef.meta?.label ?? column.id}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Select
        items={operatorItems}
        modal={false}
        onOpenChange={(open) => setOpenPanel(open ? "operator" : null)}
        onValueChange={(value) => {
          if (value == null) return;
          const next = value as FilterOperator;
          onFilterUpdate(filter.filterId, {
            operator: next,
            value:
              next === "isEmpty" || next === "isNotEmpty" ? "" : filter.value,
          });
        }}
        open={showOperatorSelector}
        value={filter.operator}
      >
        <SelectPrimitive.Trigger
          aria-controls={operatorListboxId}
          render={<Button className="lowercase" size="sm" variant="outline" />}
        >
          <SelectValue />
        </SelectPrimitive.Trigger>
        <SelectContent id={operatorListboxId} indicator="end">
          {filterOperators.map((operator) => (
            <SelectItem
              className="lowercase"
              key={operator.value}
              value={operator.value}
            >
              {operator.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FilterValueInput
        column={column}
        filter={filter}
        inputId={inputId}
        layout="menu"
        onFilterUpdate={onFilterUpdate}
        open={showValueSelector}
        setOpen={(open) => setOpenPanel(open ? "value" : null)}
      />
      <Button
        aria-controls={filterItemId}
        aria-label="Remove filter"
        onClick={() => onFilterRemove(filter.filterId)}
        size="sm"
        variant="outline"
      >
        <XIcon />
      </Button>
    </Group>
  );
}

interface FilterValueSelectorProps<TData extends RowData> {
  column: Column<DataTableFeatures, TData>;
  onSelect: (value: string) => void;
  value: string;
}

function FilterValueSelector<TData extends RowData>({
  column,
  value,
  onSelect,
}: FilterValueSelectorProps<TData>) {
  const variant = column.columnDef.meta?.variant ?? "text";

  switch (variant) {
    case "boolean":
      return (
        <CommandGroup>
          <CommandItem onClick={() => onSelect("true")} value="true">
            True
          </CommandItem>
          <CommandItem onClick={() => onSelect("false")} value="false">
            False
          </CommandItem>
        </CommandGroup>
      );

    case "select":
    case "multiSelect":
      return (
        <CommandGroup>
          {column.columnDef.meta?.options?.map((option) => (
            <CommandItem
              key={option.value}
              onClick={() => onSelect(option.value)}
              value={option.value}
            >
              {option.icon && <option.icon />}
              <span className="truncate">{option.label}</span>
              {option.count && (
                <Badge className="ml-auto" size="count" variant="count-muted">
                  {option.count}
                </Badge>
              )}
            </CommandItem>
          ))}
        </CommandGroup>
      );

    case "date":
    case "dateRange":
      return (
        <Calendar
          captionLayout="dropdown"
          mode="single"
          onSelect={(date) => onSelect(date?.getTime().toString() ?? "")}
          selected={value ? new Date(value) : undefined}
        />
      );

    default: {
      const isEmpty = !value.trim();

      return (
        <CommandGroup>
          <CommandItem
            disabled={isEmpty}
            onClick={() => onSelect(value)}
            value={value}
          >
            {isEmpty ? (
              <>
                <TextIcon />
                <span>Type to add filter...</span>
              </>
            ) : (
              <>
                <BadgeCheckIcon />
                <span className="truncate">Filter by &quot;{value}&quot;</span>
              </>
            )}
          </CommandItem>
        </CommandGroup>
      );
    }
  }
}
