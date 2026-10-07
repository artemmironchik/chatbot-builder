"use client";

import type { RowData } from "@tanstack/react-table";
import { CheckIcon, Settings2Icon } from "lucide-react";
import { type ComponentProps, useMemo } from "react";

import type { SharedTable } from "~/components/data/shared/features";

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

import { cn } from "~/lib/cn";

interface DataTableViewOptionsProps<TData extends RowData>
  extends ComponentProps<typeof PopoverContent> {
  disabled?: boolean;
  table: SharedTable<TData>;
}

export function DataTableViewOptions<TData extends RowData>({
  table,
  disabled,
  className,
  ...props
}: DataTableViewOptionsProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const columns = useMemo(
    () =>
      table
        .getAllColumns()
        .filter(
          (column) =>
            typeof column.accessorFn !== "undefined" && column.getCanHide()
        ),
    [table]
  );

  const columnItems = useMemo(
    () =>
      columns.map((column) => ({
        label: column.columnDef.meta?.label ?? column.id,
        value: column.id,
      })),
    [columns]
  );

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            aria-label="Toggle columns"
            className="ms-auto hidden lg:flex"
            disabled={disabled}
            role="combobox"
            size="sm"
            variant="outline"
          />
        }
      >
        <Settings2Icon />
        View
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className={cn("w-44 p-0", className)}
        {...props}
      >
        {/* Command (Autocomplete inline+open) is preferred over Combobox here:
            we render an always-open list inside an existing popover, with a
            persistent search input on top. Combobox's input-as-trigger would
            create a popover-inside-popover. */}
        <Command items={columnItems}>
          <CommandInput placeholder="Search columns..." />
          <CommandList>
            <CommandEmpty>No columns found.</CommandEmpty>
            <CommandGroup>
              {columns.map((column) => (
                <CommandItem
                  key={column.id}
                  onClick={() =>
                    column.toggleVisibility(!column.getIsVisible())
                  }
                  value={column.id}
                >
                  <span className="truncate">
                    {column.columnDef.meta?.label ?? column.id}
                  </span>
                  <CheckIcon
                    className={cn(
                      "ms-auto size-4 shrink-0",
                      column.getIsVisible() ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
