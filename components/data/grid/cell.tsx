"use client";
import type { RowData } from "@tanstack/react-table";
import { type ComponentType, memo } from "react";

import { CheckboxCell } from "~/components/data/grid/cells/checkbox-cell";
import { DateCell } from "~/components/data/grid/cells/date-cell";
import { FileCell } from "~/components/data/grid/cells/file-cell";
import { LongTextCell } from "~/components/data/grid/cells/long-text-cell";
import { MultiSelectCell } from "~/components/data/grid/cells/multi-select-cell";
import { NumberCell } from "~/components/data/grid/cells/number-cell";
import { SelectCell } from "~/components/data/grid/cells/select-cell";
import { ShortTextCell } from "~/components/data/grid/cells/short-text-cell";
import { UrlCell } from "~/components/data/grid/cells/url-cell";
import type { DataGridCellProps } from "~/components/data/grid/types";

// kept memo: hottest path — every cell renders per row × column; custom
// comparator fast-paths on stable primitive props before deeper checks
// (Compiler default Object.is can't replicate this domain-specific gating)
export const DataGridCell = memo(DataGridCellImpl, (prev, next) => {
  // Fast path: check stable primitive props first
  if (prev.isFocused !== next.isFocused) return false;
  if (prev.isEditing !== next.isEditing) return false;
  if (prev.isSelected !== next.isSelected) return false;
  if (prev.isSearchMatch !== next.isSearchMatch) return false;
  if (prev.isActiveSearchMatch !== next.isActiveSearchMatch) return false;
  if (prev.readOnly !== next.readOnly) return false;
  if (prev.rowIndex !== next.rowIndex) return false;
  if (prev.columnId !== next.columnId) return false;
  if (prev.rowHeight !== next.rowHeight) return false;

  // Check cell value using row.original instead of getValue() for stability
  // getValue() is unstable and recreates on every render, breaking memoization
  const prevValue = (prev.cell.row.original as Record<string, unknown>)[
    prev.columnId
  ];
  const nextValue = (next.cell.row.original as Record<string, unknown>)[
    next.columnId
  ];
  if (prevValue !== nextValue) {
    return false;
  }

  // Check cell/row identity
  if (prev.cell.row.id !== next.cell.row.id) return false;

  return true;
}) as typeof DataGridCellImpl;

function DataGridCellImpl<TData extends RowData>({
  cell,
  tableMeta,
  rowIndex,
  columnId,
  isFocused,
  isEditing,
  isSelected,
  isSearchMatch,
  isActiveSearchMatch,
  readOnly,
  rowHeight,
}: DataGridCellProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const cellOpts = cell.column.columnDef.meta?.cell;
  const variant = cellOpts?.variant ?? "text";

  let Comp: ComponentType<DataGridCellProps<TData>>;

  switch (variant) {
    case "short-text":
      Comp = ShortTextCell;
      break;
    case "long-text":
      Comp = LongTextCell;
      break;
    case "number":
      Comp = NumberCell;
      break;
    case "url":
      Comp = UrlCell;
      break;
    case "checkbox":
      Comp = CheckboxCell;
      break;
    case "select":
      Comp = SelectCell;
      break;
    case "multi-select":
      Comp = MultiSelectCell;
      break;
    case "date":
      Comp = DateCell;
      break;
    case "file":
      Comp = FileCell;
      break;

    default:
      Comp = ShortTextCell;
      break;
  }

  return (
    <Comp
      cell={cell}
      columnId={columnId}
      isActiveSearchMatch={isActiveSearchMatch}
      isEditing={isEditing}
      isFocused={isFocused}
      isSearchMatch={isSearchMatch}
      isSelected={isSelected}
      readOnly={readOnly}
      rowHeight={rowHeight}
      rowIndex={rowIndex}
      tableMeta={tableMeta}
    />
  );
}
