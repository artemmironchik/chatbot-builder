"use client";

import type { ColumnDef, Row } from "@tanstack/react-table";
import { format } from "date-fns";
import {
  ArrowUpDownIcon,
  CalendarIcon,
  CircleDashedIcon,
  ClockIcon,
  EllipsisIcon,
  TextIcon,
} from "lucide-react";
import { type Dispatch, type SetStateAction, useTransition } from "react";

import {
  getPriorityIcon,
  getStatusIcon,
  TASK_LABELS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskLabel,
  type TaskPriority,
  type TaskStatus,
} from "~/app/showcase/_components/data-table/data";

import type { DataTableFeatures } from "~/components/data/shared/features";
import type { DataTableRowAction } from "~/components/data/shared/types";
import { DataTableColumnHeader } from "~/components/data/table/column-header";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import { Checkbox } from "~/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
import { toast } from "~/ui/toast-helpers";

import { DATE_FORMAT } from "~/constants/dates";

interface GetTasksColumnsProps {
  estimatedHoursRange: { max: number; min: number };
  onUpdate: (id: string, patch: Partial<Task>) => void;
  priorityCounts: Record<TaskPriority, number>;
  setRowAction: Dispatch<SetStateAction<DataTableRowAction<Task> | null>>;
  statusCounts: Record<TaskStatus, number>;
}

export function getTasksColumns({
  statusCounts,
  priorityCounts,
  estimatedHoursRange,
  setRowAction,
  onUpdate,
}: GetTasksColumnsProps): ColumnDef<DataTableFeatures, Task>[] {
  return [
    {
      cell: ({ row }) => (
        <Checkbox
          aria-label="Select row"
          checked={row.getIsSelected()}
          className="translate-y-0.5"
          onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
        />
      ),
      enableHiding: false,
      enableSorting: false,
      header: ({ table }) => (
        <Checkbox
          aria-label="Select all"
          checked={table.getIsAllPageRowsSelected()}
          className="translate-y-0.5"
          indeterminate={
            table.getIsSomePageRowsSelected() &&
            !table.getIsAllPageRowsSelected()
          }
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(Boolean(value))
          }
        />
      ),
      id: "select",
      size: 40,
    },
    {
      accessorKey: "code",
      cell: ({ row }) => <div className="w-20">{row.getValue("code")}</div>,
      enableHiding: false,
      enableSorting: false,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} label="Task" />
      ),
      id: "code",
    },
    {
      accessorKey: "title",
      cell: ({ row }) => {
        const label = row.original.label;
        return (
          <div className="flex items-center gap-2">
            {label && (
              <Badge className="capitalize" variant="outline">
                {label}
              </Badge>
            )}
            <span className="max-w-125 truncate font-medium">
              {row.getValue("title")}
            </span>
          </div>
        );
      },
      enableColumnFilter: true,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} label="Title" />
      ),
      id: "title",
      meta: {
        icon: TextIcon,
        label: "Title",
        placeholder: "Search titles...",
        variant: "text",
      },
    },
    {
      accessorKey: "status",
      cell: ({ cell }) => {
        const status = cell.getValue<TaskStatus>();
        const Icon = getStatusIcon(status);
        return (
          <Badge className="py-1 [&>svg]:size-3.5" variant="outline">
            <Icon />
            <span className="capitalize">{status}</span>
          </Badge>
        );
      },
      enableColumnFilter: true,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} label="Status" />
      ),
      id: "status",
      meta: {
        icon: CircleDashedIcon,
        label: "Status",
        options: TASK_STATUSES.map((status) => ({
          count: statusCounts[status],
          icon: getStatusIcon(status),
          label: status.charAt(0).toUpperCase() + status.slice(1),
          value: status,
        })),
        variant: "multiSelect",
      },
    },
    {
      accessorKey: "priority",
      cell: ({ cell }) => {
        const priority = cell.getValue<TaskPriority>();
        const Icon = getPriorityIcon(priority);
        return (
          <Badge className="py-1 [&>svg]:size-3.5" variant="outline">
            <Icon />
            <span className="capitalize">{priority}</span>
          </Badge>
        );
      },
      enableColumnFilter: true,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} label="Priority" />
      ),
      id: "priority",
      meta: {
        icon: ArrowUpDownIcon,
        label: "Priority",
        options: TASK_PRIORITIES.map((priority) => ({
          count: priorityCounts[priority],
          icon: getPriorityIcon(priority),
          label: priority.charAt(0).toUpperCase() + priority.slice(1),
          value: priority,
        })),
        variant: "multiSelect",
      },
    },
    {
      accessorKey: "estimatedHours",
      cell: ({ cell }) => {
        const hours = cell.getValue<number>();
        return <div className="w-20 text-right">{hours}</div>;
      },
      enableColumnFilter: true,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} label="Est. Hours" />
      ),
      id: "estimatedHours",
      meta: {
        icon: ClockIcon,
        label: "Est. Hours",
        range: [estimatedHoursRange.min, estimatedHoursRange.max],
        unit: "hr",
        variant: "range",
      },
    },
    {
      accessorKey: "createdAt",
      cell: ({ cell }) => {
        const d = cell.getValue<Date>();
        return d ? format(d, DATE_FORMAT) : "";
      },
      enableColumnFilter: true,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} label="Created At" />
      ),
      id: "createdAt",
      meta: {
        icon: CalendarIcon,
        label: "Created At",
        variant: "dateRange",
      },
    },
    {
      cell: ({ row }) => (
        <ActionsCell
          onUpdate={onUpdate}
          row={row}
          setRowAction={setRowAction}
        />
      ),
      id: "actions",
      size: 40,
    },
  ];
}

function ActionsCell({
  row,
  onUpdate,
  setRowAction,
}: {
  onUpdate: (id: string, patch: Partial<Task>) => void;
  row: Row<DataTableFeatures, Task>;
  setRowAction: Dispatch<SetStateAction<DataTableRowAction<Task> | null>>;
}) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const [isPending, startTransition] = useTransition();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label="Open menu"
            className="data-popup-open:bg-muted"
            variant="ghost"
          />
        }
      >
        <EllipsisIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem
          onClick={() => setRowAction({ row, variant: "update" })}
        >
          Edit
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Labels</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              onValueChange={(value) => {
                startTransition(() => {
                  onUpdate(row.original.id, { label: value as TaskLabel });
                  toast.success("Label updated");
                });
              }}
              value={row.original.label}
            >
              {TASK_LABELS.map((label) => (
                <DropdownMenuRadioItem
                  className="capitalize"
                  disabled={isPending}
                  key={label}
                  value={label}
                >
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => setRowAction({ row, variant: "delete" })}
        >
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
