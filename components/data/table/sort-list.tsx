"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import type { ColumnSort, RowData, SortDirection } from "@tanstack/react-table";
import {
  ArrowDownUpIcon,
  ChevronsUpDownIcon,
  GripVerticalIcon,
  Trash2Icon,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { dataTableConfig } from "~/components/data/shared/config";
import type { SharedTable } from "~/components/data/shared/features";
import { useRemoveOnKeyDown } from "~/components/data/table/_use-remove-on-key-down";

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

import { cn } from "~/lib/cn";

const REMOVE_SORT_SHORTCUTS = ["backspace", "delete"];
const SORT_DIRECTION_ITEMS: Record<SortDirection, string> = Object.fromEntries(
  dataTableConfig.sortOrders.map((order) => [order.value, order.label])
) as Record<SortDirection, string>;

interface DataTableSortListProps<TData extends RowData>
  extends ComponentProps<typeof PopoverContent> {
  disabled?: boolean;
  table: SharedTable<TData>;
}

export function DataTableSortList<TData extends RowData>({
  table,
  disabled,
  ...props
}: DataTableSortListProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const id = useId();
  const labelId = useId();
  const descriptionId = useId();
  const [open, setOpen] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const sorting = table.state.sorting;
  const onSortingChange = table.setSorting;

  // biome-ignore lint/correctness/useExhaustiveDependencies: depend on `table.options.columns` (the consumer-supplied columnDefs ref) — `table` itself churns per render and would defeat the memo.
  const { columnLabels, columns } = useMemo(() => {
    const labels = new Map<string, string>();
    const sortingIds = new Set(sorting.map((s) => s.id));
    const availableColumns: { id: string; label: string }[] = [];

    for (const column of table.getAllColumns()) {
      if (!column.getCanSort()) continue;

      const label = column.columnDef.meta?.label ?? column.id;
      labels.set(column.id, label);

      if (!sortingIds.has(column.id)) {
        availableColumns.push({ id: column.id, label });
      }
    }

    return {
      columnLabels: labels,
      columns: availableColumns,
    };
  }, [sorting, table.options.columns]);

  const onSortAdd = useCallback(() => {
    const firstColumn = columns[0];
    if (!firstColumn) return;

    onSortingChange((prevSorting) => [
      ...prevSorting,
      { desc: false, id: firstColumn.id },
    ]);
  }, [columns, onSortingChange]);

  const onSortUpdate = useCallback(
    (sortId: string, updates: Partial<ColumnSort>) => {
      onSortingChange((prevSorting) => {
        if (!prevSorting) return prevSorting;
        return prevSorting.map((sort) =>
          sort.id === sortId ? { ...sort, ...updates } : sort
        );
      });
    },
    [onSortingChange]
  );

  const onSortRemove = useCallback(
    (sortId: string) => {
      onSortingChange((prevSorting) =>
        prevSorting.filter((item) => item.id !== sortId)
      );
    },
    [onSortingChange]
  );

  const onSortingReset = useCallback(
    () => onSortingChange(table.initialState.sorting),
    [onSortingChange, table.initialState.sorting]
  );

  useHotkey("Mod+Shift+S", () => setOpen((prev) => !prev), {
    conflictBehavior: "replace",
    ignoreInputs: true,
    preventDefault: true,
  });

  const onTriggerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (
        REMOVE_SORT_SHORTCUTS.includes(event.key?.toLowerCase() ?? "") &&
        sorting.length > 0
      ) {
        event.preventDefault();
        onSortingReset();
      }
    },
    [sorting.length, onSortingReset]
  );

  return (
    <Sortable
      getItemValue={(item) => item.id}
      onValueChange={onSortingChange}
      value={sorting}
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
          <ArrowDownUpIcon />
          Sort
          {sorting.length > 0 && (
            <Badge className="font-mono" size="sm" variant="secondary">
              {sorting.length}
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
            sorting.length > 0 && "sm:min-w-90"
          )}
          contentClassName="flex flex-col gap-4"
          {...props}
        >
          <div className="flex flex-col gap-1">
            <h4 className="font-medium leading-none" id={labelId}>
              {sorting.length > 0 ? "Sort by" : "No sorting applied"}
            </h4>
            <p
              className={cn(
                "text-muted-foreground text-sm",
                sorting.length > 0 && "sr-only"
              )}
              id={descriptionId}
            >
              {sorting.length > 0
                ? "Modify sorting to organize your rows."
                : "Add sorting to organize your rows."}
            </p>
          </div>
          {sorting.length > 0 && (
            <SortableContent
              className="flex max-h-75 flex-col gap-2 overflow-y-auto [scrollbar-gutter:stable]"
              role="list"
            >
              {sorting.map((sort, index) => (
                <DataTableSortItem
                  columnLabels={columnLabels}
                  columns={columns}
                  key={`${sort.id}-${index}`}
                  onSortRemove={onSortRemove}
                  onSortUpdate={onSortUpdate}
                  sort={sort}
                  sortItemId={`${id}-sort-${sort.id}`}
                />
              ))}
            </SortableContent>
          )}
          <div className="flex w-full items-center gap-2">
            <Button
              disabled={columns.length === 0}
              onClick={onSortAdd}
              ref={addButtonRef}
              size="sm"
            >
              Add sort
            </Button>
            {sorting.length > 0 && (
              <Button onClick={onSortingReset} size="sm" variant="outline">
                Reset sorting
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>
      <SortableOverlay>
        <div className="flex items-center gap-2">
          <div className="h-field-sm w-44 rounded-lg bg-primary/10 sm:h-field-xs" />
          <div className="h-field-sm w-24 rounded-lg bg-primary/10 sm:h-field-xs" />
          <div className="size-field-sm shrink-0 rounded-lg bg-primary/10 sm:size-field-xs" />
          <div className="size-field-sm shrink-0 rounded-lg bg-primary/10 sm:size-field-xs" />
        </div>
      </SortableOverlay>
    </Sortable>
  );
}

interface DataTableSortItemProps {
  columnLabels: Map<string, string>;
  columns: { id: string; label: string }[];
  onSortRemove: (sortId: string) => void;
  onSortUpdate: (sortId: string, updates: Partial<ColumnSort>) => void;
  sort: ColumnSort;
  sortItemId: string;
}

function DataTableSortItem({
  sort,
  sortItemId,
  columns,
  columnLabels,
  onSortUpdate,
  onSortRemove,
}: DataTableSortItemProps) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const fieldListboxId = `${sortItemId}-field-listbox`;
  const fieldTriggerId = `${sortItemId}-field-trigger`;
  const directionListboxId = `${sortItemId}-direction-listbox`;

  const [showFieldSelector, setShowFieldSelector] = useState(false);
  const [showDirectionSelector, setShowDirectionSelector] = useState(false);

  const fieldItems = useMemo(
    () => columns.map((c) => ({ label: c.label, value: c.id })),
    [columns]
  );

  const onItemKeyDown = useRemoveOnKeyDown({
    enabled: !(showFieldSelector || showDirectionSelector),
    onRemove: () => onSortRemove(sort.id),
  });

  return (
    <SortableItem
      className="flex items-center gap-2"
      id={sortItemId}
      onKeyDown={onItemKeyDown}
      role="listitem"
      tabIndex={-1}
      value={sort.id}
    >
      <Popover
        modal="trap-focus"
        onOpenChange={setShowFieldSelector}
        open={showFieldSelector}
      >
        <PopoverTrigger
          render={
            <Button
              aria-controls={fieldListboxId}
              className="w-44 justify-between"
              id={fieldTriggerId}
              size="sm"
              variant="outline"
            />
          }
        >
          <span className="truncate">{columnLabels.get(sort.id)}</span>
          <ChevronsUpDownIcon className={selectTriggerIconClassName} />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-(--anchor-width) p-0"
          id={fieldListboxId}
        >
          <Command indicator="end" items={fieldItems}>
            <CommandInput placeholder="Search fields..." />
            <CommandList>
              <CommandEmpty>No fields found.</CommandEmpty>
              <CommandGroup>
                {columns.map((column) => (
                  <CommandItem
                    data-selected={column.id === sort.id || undefined}
                    key={column.id}
                    onClick={() => {
                      onSortUpdate(sort.id, { id: column.id });
                      setShowFieldSelector(false);
                    }}
                    value={column.id}
                  >
                    <span className="truncate">{column.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Select
        items={SORT_DIRECTION_ITEMS}
        modal={false}
        onOpenChange={setShowDirectionSelector}
        onValueChange={(value) => {
          if (value == null) return;
          onSortUpdate(sort.id, { desc: (value as SortDirection) === "desc" });
        }}
        open={showDirectionSelector}
        value={sort.desc ? "desc" : "asc"}
      >
        <SelectTrigger
          appearance="button"
          aria-controls={directionListboxId}
          className="w-24 min-w-0"
          size="sm"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          className="min-w-(--anchor-width)"
          id={directionListboxId}
          indicator="end"
        >
          {dataTableConfig.sortOrders.map((order) => (
            <SelectItem key={order.value} value={order.value}>
              {order.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        aria-controls={sortItemId}
        aria-label="Remove sort"
        onClick={() => onSortRemove(sort.id)}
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
