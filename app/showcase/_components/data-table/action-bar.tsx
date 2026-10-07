"use client";

import type { ReactTable } from "@tanstack/react-table";
import { download, generateCsv, mkConfig } from "export-to-csv";
import {
  ArrowUpIcon,
  CheckCircle2Icon,
  DownloadIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useCallback, useState } from "react";

import {
  getPriorityIcon,
  getStatusIcon,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "~/app/showcase/_components/data-table/data";
import { DeleteTasksDialog } from "~/app/showcase/_components/data-table/delete-dialog";

import type { DataTableFeatures } from "~/components/data/shared/features";

import {
  ActionBar,
  ActionBarClose,
  ActionBarGroup,
  ActionBarItem,
  ActionBarSelection,
  ActionBarSeparator,
} from "~/ui/action-bar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
import { toast } from "~/ui/toast-helpers";

interface TasksActionBarProps {
  onBulkDelete: (ids: string[]) => void;
  onBulkUpdate: (ids: string[], patch: Partial<Task>) => void;
  table: ReactTable<DataTableFeatures, Task>;
}

const csvConfig = mkConfig({
  decimalSeparator: ".",
  fieldSeparator: ",",
  filename: "tasks",
  useKeysAsHeaders: true,
});

export function TasksActionBar({
  table,
  onBulkUpdate,
  onBulkDelete,
}: TasksActionBarProps) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const rows = table.getFilteredSelectedRowModel().rows;
  const count = rows.length;
  const [deleteOpen, setDeleteOpen] = useState(false);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!open) table.toggleAllRowsSelected(false);
    },
    [table]
  );

  const onUpdate = useCallback(
    (patch: Partial<Task>) => {
      const ids = rows.map((r) => r.original.id);
      onBulkUpdate(ids, patch);
      toast.success(`Updated ${ids.length} task${ids.length === 1 ? "" : "s"}`);
    },
    [rows, onBulkUpdate]
  );

  const onExport = useCallback(() => {
    if (rows.length === 0) return;
    const csv = generateCsv(csvConfig)(
      rows.map((r) => ({
        code: r.original.code,
        createdAt: r.original.createdAt.toISOString(),
        estimatedHours: r.original.estimatedHours,
        id: r.original.id,
        label: r.original.label,
        priority: r.original.priority,
        status: r.original.status,
        title: r.original.title,
      }))
    );
    download(csvConfig)(csv);
    toast.success(`Exported ${rows.length} tasks`);
  }, [rows]);

  const onDeleteSuccess = useCallback(() => {
    table.toggleAllRowsSelected(false);
  }, [table]);

  return (
    <>
      <ActionBar onOpenChange={onOpenChange} open={count > 0}>
        <ActionBarSelection>
          <span className="font-medium">{count}</span>
          <span>selected</span>
          <ActionBarSeparator />
          <ActionBarClose>
            <XIcon />
          </ActionBarClose>
        </ActionBarSelection>
        <ActionBarSeparator />
        <ActionBarGroup>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <ActionBarItem onSelect={(event) => event.preventDefault()} />
              }
            >
              <CheckCircle2Icon />
              Status
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {TASK_STATUSES.map((status) => {
                const Icon = getStatusIcon(status);
                return (
                  <DropdownMenuItem
                    className="capitalize"
                    key={status}
                    onClick={() => onUpdate({ status: status as TaskStatus })}
                  >
                    <Icon />
                    {status}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <ActionBarItem onSelect={(event) => event.preventDefault()} />
              }
            >
              <ArrowUpIcon />
              Priority
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {TASK_PRIORITIES.map((priority) => {
                const Icon = getPriorityIcon(priority);
                return (
                  <DropdownMenuItem
                    className="capitalize"
                    key={priority}
                    onClick={() =>
                      onUpdate({ priority: priority as TaskPriority })
                    }
                  >
                    <Icon />
                    {priority}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
          <ActionBarItem onClick={onExport}>
            <DownloadIcon />
            Export
          </ActionBarItem>
          <ActionBarItem
            onClick={() => setDeleteOpen(true)}
            onSelect={(event) => event.preventDefault()}
            variant="destructive-outline"
          >
            <Trash2Icon />
            Delete
          </ActionBarItem>
        </ActionBarGroup>
      </ActionBar>
      <DeleteTasksDialog
        onDelete={onBulkDelete}
        onOpenChange={setDeleteOpen}
        onSuccess={onDeleteSuccess}
        open={deleteOpen}
        showTrigger={false}
        tasks={rows.map((r) => r.original)}
      />
    </>
  );
}
