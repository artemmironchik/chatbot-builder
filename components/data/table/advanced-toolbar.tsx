"use client";

import type { ReactTable, RowData } from "@tanstack/react-table";
import type { ComponentProps } from "react";

import type { DataTableFeatures } from "~/components/data/shared/features";
import { DataTableViewOptions } from "~/components/data/table/view-options";

import { cn } from "~/lib/cn";

interface DataTableAdvancedToolbarProps<TData extends RowData>
  extends ComponentProps<"div"> {
  table: ReactTable<DataTableFeatures, TData>;
}

export function DataTableAdvancedToolbar<TData extends RowData>({
  table,
  children,
  className,
  ...props
}: DataTableAdvancedToolbarProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  return (
    <div
      aria-orientation="horizontal"
      className={cn("flex w-full items-start justify-between gap-2", className)}
      role="toolbar"
      {...props}
    >
      <div className="flex flex-1 flex-wrap items-center gap-2">{children}</div>
      <div className="flex items-center gap-2">
        <DataTableViewOptions align="end" table={table} />
      </div>
    </div>
  );
}
