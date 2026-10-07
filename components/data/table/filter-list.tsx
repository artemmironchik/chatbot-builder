"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import type { RowData } from "@tanstack/react-table";
import {
  ChevronsUpDownIcon,
  GripVerticalIcon,
  ListFilterIcon,
  Trash2Icon,
} from "lucide-react";
import { parseAsStringEnum, useQueryState } from "nuqs";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  SharedColumn,
  SharedTable,
} from "~/components/data/shared/features";
import { getFiltersStateParser } from "~/components/data/shared/parsers";
import type {
  ExtendedColumnFilter,
  FilterOperator,
  JoinOperator,
} from "~/components/data/shared/types";
import { FilterValueInput } from "~/components/data/table/_filter-value-input";
import { JoinOperatorCell } from "~/components/data/table/_join-operator-cell";
import { useRemoveOnKeyDown } from "~/components/data/table/_use-remove-on-key-down";
import {
  getDefaultFilterOperator,
  getFilterOperators,
} from "~/components/data/table/utils";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  selectTriggerIconClassName,
} from "~/ui/select";
import {
  Sortable,
  SortableContent,
  SortableItem,
  SortableItemHandle,
  SortableOverlay,
} from "~/ui/sortable";

import { useDebouncedCallback } from "~/hooks/use-debounced-callback";

import { cn } from "~/lib/cn";

import { generateId } from "~/utils/id";

const DEBOUNCE_MS = 300;
const THROTTLE_MS = 50;
const REMOVE_FILTER_SHORTCUTS = ["backspace", "delete"];

type OpenPanel = "field" | "operator" | "value" | null;

interface DataTableFilterListProps<TData extends RowData>
  extends ComponentProps<typeof PopoverContent> {
  debounceMs?: number;
  disabled?: boolean;
  shallow?: boolean;
  table: SharedTable<TData>;
  throttleMs?: number;
}

export function DataTableFilterList<TData extends RowData>({
  table,
  debounceMs = DEBOUNCE_MS,
  throttleMs = THROTTLE_MS,
  shallow = true,
  disabled,
  ...props
}: DataTableFilterListProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const id = useId();
  const labelId = useId();
  const descriptionId = useId();
  const [open, setOpen] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: depend on `table.options.columns` (the consumer-supplied columnDefs ref) — `table` itself churns per render and would defeat the memo.
  const columns = useMemo(
    () => table.getAllColumns().filter((column) => column.getCanFilter()),
    [table.options.columns]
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

  const [joinOperator, setJoinOperator] = useQueryState(
    table.options.meta?.queryKeys?.joinOperator ?? "",
    parseAsStringEnum(["and", "or"]).withDefault("and").withOptions({
      clearOnDefault: true,
      shallow,
    })
  );

  const onFilterAdd = useCallback(() => {
    const column = columns[0];

    if (!column) return;

    debouncedSetFilters([
      ...filters,
      {
        filterId: generateId({ length: 8 }),
        id: column.id as Extract<keyof TData, string>,
        operator: getDefaultFilterOperator(
          column.columnDef.meta?.variant ?? "text"
        ),
        value: "",
        variant: column.columnDef.meta?.variant ?? "text",
      },
    ]);
  }, [columns, filters, debouncedSetFilters]);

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

  const onFilterRemove = useCallback(
    (filterId: string) => {
      const updatedFilters = filters.filter(
        (filter) => filter.filterId !== filterId
      );
      setFilters(updatedFilters);
      requestAnimationFrame(() => {
        addButtonRef.current?.focus();
      });
    },
    [filters, setFilters]
  );

  const onFiltersReset = useCallback(() => {
    setFilters(null);
    setJoinOperator("and");
  }, [setFilters, setJoinOperator]);

  useHotkey("Mod+Shift+F", () => setOpen((prev) => !prev), {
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
    <Sortable
      getItemValue={(item) => item.filterId}
      onValueChange={setFilters}
      value={filters}
    >
      <Popover modal="trap-focus" onOpenChange={setOpen} open={open}>
        <PopoverTrigger
          render={
            <Button
              disabled={disabled}
              onKeyDown={onTriggerKeyDown}
              size="sm"
              variant="outline"
            />
          }
        >
          <ListFilterIcon />
          Filter
          {filters.length > 0 && (
            <Badge className="font-mono" size="sm" variant="secondary">
              {filters.length}
            </Badge>
          )}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-describedby={descriptionId}
          aria-labelledby={labelId}
          className={cn(
            "**:data-[slot=popover-viewport]:overflow-y-visible",
            "[&_button:active]:translate-y-0!",
            filters.length > 0 && "sm:min-w-160"
          )}
          contentClassName="space-y-4"
          {...props}
        >
          <div className="flex flex-col gap-1">
            <h4 className="font-medium leading-none" id={labelId}>
              {filters.length > 0 ? "Filters" : "No filters applied"}
            </h4>
            <p
              className={cn(
                "text-muted-foreground text-sm",
                filters.length > 0 && "sr-only"
              )}
              id={descriptionId}
            >
              {filters.length > 0
                ? "Modify filters to refine your rows."
                : "Add filters to refine your rows."}
            </p>
          </div>
          {filters.length > 0 ? (
            <SortableContent
              className="flex max-h-75 flex-col gap-2 overflow-y-auto [scrollbar-gutter:stable]"
              role="list"
            >
              {filters.map((filter, index) => (
                <DataTableFilterItem<TData>
                  columns={columns}
                  filter={filter}
                  filterItemId={`${id}-filter-${filter.filterId}`}
                  index={index}
                  joinOperator={joinOperator}
                  key={filter.filterId}
                  onFilterRemove={onFilterRemove}
                  onFilterUpdate={onFilterUpdate}
                  setJoinOperator={setJoinOperator}
                />
              ))}
            </SortableContent>
          ) : null}
          <div className="flex w-full items-center gap-2">
            <Button onClick={onFilterAdd} ref={addButtonRef} size="sm">
              Add filter
            </Button>
            {filters.length > 0 ? (
              <Button onClick={onFiltersReset} size="sm" variant="outline">
                Reset filters
              </Button>
            ) : null}
          </div>
        </PopoverContent>
      </Popover>
      <SortableOverlay>
        <div className="flex items-center gap-2">
          <div className="h-7.5 min-w-18 rounded-lg bg-primary/10 sm:h-6.5" />
          <div className="h-7.5 w-32 rounded-lg bg-primary/10 sm:h-6.5" />
          <div className="h-7.5 w-32 rounded-lg bg-primary/10 sm:h-6.5" />
          <div className="h-field-sm min-w-36 max-w-60 flex-1 rounded-lg bg-primary/10 sm:h-field-xs" />
          <div className="size-7.5 shrink-0 rounded-lg bg-primary/10 sm:size-6.5" />
          <div className="size-7.5 shrink-0 rounded-lg bg-primary/10 sm:size-6.5" />
        </div>
      </SortableOverlay>
    </Sortable>
  );
}

interface DataTableFilterItemProps<TData extends RowData> {
  columns: SharedColumn<TData>[];
  filter: ExtendedColumnFilter<TData>;
  filterItemId: string;
  index: number;
  joinOperator: JoinOperator;
  onFilterRemove: (filterId: string) => void;
  onFilterUpdate: (
    filterId: string,
    updates: Partial<Omit<ExtendedColumnFilter<TData>, "filterId">>
  ) => void;
  setJoinOperator: (value: JoinOperator) => void;
}

function DataTableFilterItem<TData extends RowData>({
  filter,
  index,
  filterItemId,
  joinOperator,
  setJoinOperator,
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

  const joinOperatorListboxId = `${filterItemId}-join-operator-listbox`;
  const fieldListboxId = `${filterItemId}-field-listbox`;
  const operatorListboxId = `${filterItemId}-operator-listbox`;
  const inputId = `${filterItemId}-input`;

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
    <SortableItem
      className="flex items-center gap-2"
      id={filterItemId}
      onKeyDown={onItemKeyDown}
      role="listitem"
      tabIndex={-1}
      value={filter.filterId}
    >
      <JoinOperatorCell
        index={index}
        joinOperator={joinOperator}
        listboxId={joinOperatorListboxId}
        setJoinOperator={setJoinOperator}
      />
      <Popover
        modal="trap-focus"
        onOpenChange={(open) => setOpenPanel(open ? "field" : null)}
        open={showFieldSelector}
      >
        <PopoverTrigger
          render={
            <Button
              aria-controls={fieldListboxId}
              className="w-32 justify-between"
              size="sm"
              variant="outline"
            />
          }
        >
          <span className="truncate">
            {columns.find((column) => column.id === filter.id)?.columnDef.meta
              ?.label ?? "Select field"}
          </span>
          <ChevronsUpDownIcon className={selectTriggerIconClassName} />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-40 p-0" id={fieldListboxId}>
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
                    <span className="truncate">
                      {column.columnDef.meta?.label}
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
        <SelectTrigger
          aria-controls={operatorListboxId}
          className="w-32 min-w-0 lowercase"
          size="sm"
        >
          <SelectValue />
        </SelectTrigger>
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
      <div className="min-w-36 max-w-60 flex-1">
        <FilterValueInput
          column={column}
          filter={filter}
          inputId={inputId}
          layout="list"
          onFilterUpdate={onFilterUpdate}
          open={showValueSelector}
          setOpen={(open) => setOpenPanel(open ? "value" : null)}
        />
      </div>
      <Button
        aria-controls={filterItemId}
        aria-label="Remove filter"
        onClick={() => onFilterRemove(filter.filterId)}
        size="sm"
        variant="outline"
      >
        <Trash2Icon />
      </Button>
      <SortableItemHandle render={<Button size="sm" variant="outline" />}>
        <GripVerticalIcon />
      </SortableItemHandle>
    </SortableItem>
  );
}
