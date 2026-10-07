"use client";

import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryState,
} from "nuqs";
import { useCallback, useMemo, useState } from "react";

import { TasksActionBar } from "~/app/showcase/_components/data-table/action-bar";
import { getTasksColumns } from "~/app/showcase/_components/data-table/columns";
import {
  computeEstimatedHoursRange,
  computePriorityCounts,
  computeStatusCounts,
  makeInitialTasks,
  type Task,
} from "~/app/showcase/_components/data-table/data";
import { DeleteTasksDialog } from "~/app/showcase/_components/data-table/delete-dialog";
import {
  FeatureFlagsProvider,
  useFeatureFlags,
} from "~/app/showcase/_components/data-table/feature-flags";
import { TasksToolbarActions } from "~/app/showcase/_components/data-table/toolbar-actions";
import { UpdateTaskSheet } from "~/app/showcase/_components/data-table/update-sheet";
import type { CreateTaskSchema } from "~/app/showcase/_components/data-table/validations";

import {
  applyAdvancedFilters,
  applySorts,
} from "~/components/data/shared/in-memory";
import {
  getFiltersStateParser,
  getSortingStateParser,
} from "~/components/data/shared/parsers";
import type {
  DataTableRowAction,
  ExtendedColumnFilter,
} from "~/components/data/shared/types";
import { DataTableAdvancedToolbar } from "~/components/data/table/advanced-toolbar";
import { DataTableFilterList } from "~/components/data/table/filter-list";
import { DataTableFilterMenu } from "~/components/data/table/filter-menu";
import { useDataTable } from "~/components/data/table/hooks";
import { DataTableSortList } from "~/components/data/table/sort-list";
import { DataTable } from "~/components/data/table/table";
import { DataTableToolbar } from "~/components/data/table/toolbar";

export function DataTableSection() {
  return (
    <FeatureFlagsProvider>
      <TasksTable />
    </FeatureFlagsProvider>
  );
}

function TasksTable() {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const { enableAdvancedFilter, filterFlag } = useFeatureFlags();

  const [allTasks, setAllTasks] = useState<Task[]>(() => makeInitialTasks());
  const [rowAction, setRowAction] = useState<DataTableRowAction<Task> | null>(
    null
  );

  const columnIds = useMemo(
    () => ["title", "status", "priority", "estimatedHours", "createdAt"],
    []
  );

  // These keys must stay in sync with the `queryKeysPrefix: "tasks"` passed to `useDataTable` below — that prefix is what the table itself reads and writes, so an unprefixed key here would leave this component's view of the URL permanently stuck at its defaults.
  const [urlFilters] = useQueryState(
    "tasks_filters",
    getFiltersStateParser<Task>(columnIds).withDefault([])
  );
  const [urlJoin] = useQueryState(
    "tasks_joinOperator",
    parseAsStringEnum(["and", "or"] as string[]).withDefault("and")
  );
  const [page] = useQueryState("tasks_page", parseAsInteger.withDefault(1));
  const [perPage] = useQueryState(
    "tasks_perPage",
    parseAsInteger.withDefault(10)
  );
  const [urlSorting] = useQueryState(
    "tasks_sort",
    getSortingStateParser<Task>(columnIds).withDefault([
      { desc: true, id: "createdAt" },
    ])
  );

  // Basic per-column URL keys (when advanced is off).
  // Must match parsers in useDataTable's filterParsers so cross-hook sync
  // via nuqs emitter receives compatible parsed values (array, not string).
  const [titleFilter] = useQueryState("title");
  const [statusFilter] = useQueryState(
    "status",
    parseAsArrayOf(parseAsString, ",")
  );
  const [priorityFilter] = useQueryState(
    "priority",
    parseAsArrayOf(parseAsString, ",")
  );

  const filteredData = useMemo(() => {
    if (enableAdvancedFilter) {
      return applyAdvancedFilters(
        allTasks,
        urlFilters as ExtendedColumnFilter<Task>[],
        urlJoin === "or" ? "or" : "and"
      );
    }
    let out = allTasks;
    if (titleFilter) {
      const q = titleFilter.toLowerCase();
      out = out.filter((t) => t.title.toLowerCase().includes(q));
    }
    if (statusFilter && statusFilter.length > 0) {
      out = out.filter((t) => statusFilter.includes(t.status));
    }
    if (priorityFilter && priorityFilter.length > 0) {
      out = out.filter((t) => priorityFilter.includes(t.priority));
    }
    return out;
  }, [
    enableAdvancedFilter,
    allTasks,
    urlFilters,
    urlJoin,
    titleFilter,
    statusFilter,
    priorityFilter,
  ]);

  const statusCounts = useMemo(() => computeStatusCounts(allTasks), [allTasks]);
  const priorityCounts = useMemo(
    () => computePriorityCounts(allTasks),
    [allTasks]
  );
  const estimatedHoursRange = useMemo(
    () => computeEstimatedHoursRange(allTasks),
    [allTasks]
  );

  // Driven by the live URL sort state rather than a fixed spec — this demo paginates in memory, so the slice below has to be sorted by whatever the user picked, not by a hardcoded default.
  const sortedData = useMemo(
    () => applySorts(filteredData, urlSorting),
    [filteredData, urlSorting]
  );

  const pageCount = Math.max(1, Math.ceil(sortedData.length / perPage));
  const paginatedData = useMemo(() => {
    const start = (page - 1) * perPage;
    return sortedData.slice(start, start + perPage);
  }, [sortedData, page, perPage]);

  const onUpdate = useCallback((id: string, patch: Partial<Task>) => {
    setAllTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, ...patch, updatedAt: new Date() } : t
      )
    );
  }, []);

  const onBulkUpdate = useCallback((ids: string[], patch: Partial<Task>) => {
    const idSet = new Set(ids);
    setAllTasks((prev) =>
      prev.map((t) =>
        idSet.has(t.id) ? { ...t, ...patch, updatedAt: new Date() } : t
      )
    );
  }, []);

  const onBulkDelete = useCallback((ids: string[]) => {
    const idSet = new Set(ids);
    setAllTasks((prev) => prev.filter((t) => !idSet.has(t.id)));
  }, []);

  const onCreate = useCallback((input: CreateTaskSchema) => {
    setAllTasks((prev) => {
      const nextCode = `TASK-${String(1000 + prev.length).padStart(4, "0")}`;
      const now = new Date();
      const newTask: Task = {
        ...input,
        archived: false,
        code: nextCode,
        createdAt: now,
        // demo only — use crypto.randomUUID() (or a server-issued id) in real apps
        id: `task-${Math.random().toString(36).slice(2, 10)}`,
        updatedAt: now,
      };
      return [newTask, ...prev];
    });
  }, []);

  const columns = useMemo(
    () =>
      getTasksColumns({
        estimatedHoursRange,
        onUpdate,
        priorityCounts,
        setRowAction,
        statusCounts,
      }),
    [estimatedHoursRange, onUpdate, priorityCounts, statusCounts]
  );

  const { table, shallow, debounceMs, throttleMs } = useDataTable<Task>({
    clearOnDefault: true,
    columns,
    data: paginatedData,
    enableAdvancedFilter,
    getRowId: (row) => row.id,
    initialState: {
      columnPinning: { end: ["actions"], start: [] },
      sorting: [{ desc: true, id: "createdAt" }],
    },
    pageCount,
    queryKeysPrefix: "tasks",
  });

  return (
    <>
      <DataTable
        actionBar={
          <TasksActionBar
            onBulkDelete={onBulkDelete}
            onBulkUpdate={onBulkUpdate}
            table={table}
          />
        }
        table={table}
      >
        {enableAdvancedFilter ? (
          <DataTableAdvancedToolbar table={table}>
            <DataTableSortList align="start" table={table} />
            {filterFlag === "advancedFilters" ? (
              <DataTableFilterList
                align="start"
                debounceMs={debounceMs}
                shallow={shallow}
                table={table}
                throttleMs={throttleMs}
              />
            ) : (
              <DataTableFilterMenu
                debounceMs={debounceMs}
                shallow={shallow}
                table={table}
                throttleMs={throttleMs}
              />
            )}
            <TasksToolbarActions onCreate={onCreate} />
          </DataTableAdvancedToolbar>
        ) : (
          <DataTableToolbar table={table}>
            <DataTableSortList align="end" table={table} />
            <TasksToolbarActions onCreate={onCreate} />
          </DataTableToolbar>
        )}
      </DataTable>
      <UpdateTaskSheet
        onOpenChange={() => setRowAction(null)}
        onUpdate={onUpdate}
        open={rowAction?.variant === "update"}
        task={rowAction?.row.original ?? null}
      />
      <DeleteTasksDialog
        onDelete={onBulkDelete}
        onOpenChange={() => setRowAction(null)}
        onSuccess={() => rowAction?.row.toggleSelected(false)}
        open={rowAction?.variant === "delete"}
        showTrigger={false}
        tasks={rowAction?.row.original ? [rowAction.row.original] : []}
      />
    </>
  );
}
