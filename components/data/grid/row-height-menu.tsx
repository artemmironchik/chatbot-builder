"use client";

import type { RowData, Table } from "@tanstack/react-table";
import {
  AlignVerticalSpaceAroundIcon,
  ChevronsDownUpIcon,
  EqualIcon,
  MinusIcon,
} from "lucide-react";
import { type ComponentProps, useCallback, useMemo } from "react";

import type { DataGridFeatures } from "~/components/data/shared/features";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";

const rowHeights = [
  {
    icon: MinusIcon,
    label: "Short",
    value: "short" as const,
  },
  {
    icon: EqualIcon,
    label: "Medium",
    value: "medium" as const,
  },
  {
    icon: AlignVerticalSpaceAroundIcon,
    label: "Tall",
    value: "tall" as const,
  },
  {
    icon: ChevronsDownUpIcon,
    label: "Extra Tall",
    value: "extra-tall" as const,
  },
] as const;

interface DataGridRowHeightMenuProps<TData extends RowData>
  extends ComponentProps<typeof SelectContent> {
  disabled?: boolean;
  table: Table<DataGridFeatures, TData>;
}

export function DataGridRowHeightMenu<TData extends RowData>({
  table,
  disabled,
  ...props
}: DataGridRowHeightMenuProps<TData>) {
  const rowHeight = table.options.meta?.rowHeight;
  const onRowHeightChange = table.options.meta?.onRowHeightChange;

  const selectedRowHeight = useMemo(
    () =>
      rowHeights.find((opt) => opt.value === rowHeight) ?? {
        icon: MinusIcon,
        label: "Short",
        value: "short" as const,
      },
    [rowHeight]
  );

  const onValueChange = useCallback(
    (value: (typeof rowHeights)[number]["value"] | null) => {
      if (value == null) return;
      onRowHeightChange?.(value);
    },
    [onRowHeightChange]
  );

  return (
    <Select disabled={disabled} onValueChange={onValueChange} value={rowHeight}>
      <SelectTrigger appearance="button" className="w-auto" size="sm">
        <SelectValue
          className="flex items-center gap-2"
          placeholder="Row height"
        >
          <selectedRowHeight.icon />
          {selectedRowHeight.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent indicator="end" {...props}>
        {rowHeights.map((option) => {
          const OptionIcon = option.icon;
          return (
            <SelectItem key={option.value} value={option.value}>
              <OptionIcon />
              {option.label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
