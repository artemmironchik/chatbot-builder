"use client";

import type { ReactTable, RowData } from "@tanstack/react-table";
import { XIcon } from "lucide-react";
import { type ComponentProps, useCallback } from "react";

import type { DataTableFeatures } from "~/components/data/shared/features";

import {
  ActionBar,
  ActionBarClose,
  ActionBarGroup,
  ActionBarItem,
  ActionBarSelection,
  ActionBarSeparator,
} from "~/ui/action-bar";

interface DataTableActionBarProps<TData extends RowData>
  extends Omit<ComponentProps<typeof ActionBar>, "open" | "onOpenChange"> {
  table: ReactTable<DataTableFeatures, TData>;
  visible?: boolean;
}

/**
 * Floating bulk-action bar wired to the table's row selection model.
 * Opens whenever `getFilteredSelectedRowModel` has at least one row.
 * Closing deselects all rows.
 */
export function DataTableActionBar<TData extends RowData>({
  table,
  visible,
  children,
  ...props
}: DataTableActionBarProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const count = table.getFilteredSelectedRowModel().rows.length;

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!open) table.toggleAllRowsSelected(false);
    },
    [table]
  );

  const open = visible ?? count > 0;

  return (
    <ActionBar onOpenChange={onOpenChange} open={open} {...props}>
      <ActionBarSelection>
        <span className="font-medium">{count}</span>
        <span>selected</span>
        <ActionBarSeparator />
        <ActionBarClose>
          <XIcon />
        </ActionBarClose>
      </ActionBarSelection>
      <ActionBarSeparator />
      <ActionBarGroup>{children}</ActionBarGroup>
    </ActionBar>
  );
}

export {
  ActionBarClose as DataTableActionBarClose,
  ActionBarGroup as DataTableActionBarGroup,
  ActionBarItem as DataTableActionBarItem,
  ActionBarSelection as DataTableActionBarSelection,
  ActionBarSeparator as DataTableActionBarSeparator,
};
