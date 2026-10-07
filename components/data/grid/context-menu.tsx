"use client";

import type {
  ColumnDef,
  ExtractTableMeta,
  RowData,
} from "@tanstack/react-table";
import { CopyIcon, EraserIcon, ScissorsIcon, Trash2Icon } from "lucide-react";
import { type CSSProperties, memo, useCallback, useMemo } from "react";

import type {
  CellUpdate,
  ContextMenuState,
} from "~/components/data/grid/types";
import { parseCellKey } from "~/components/data/grid/utils";
import type { DataGridFeatures } from "~/components/data/shared/features";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
import { toast } from "~/ui/toast-helpers";

import { useAsRef } from "~/hooks/use-as-ref";

interface DataGridContextMenuProps<TData extends RowData> {
  columns: readonly ColumnDef<DataGridFeatures, TData>[];
  contextMenu: ContextMenuState;
  tableMeta: ExtractTableMeta<DataGridFeatures, TData>;
}

export function DataGridContextMenu<TData extends RowData>({
  tableMeta,
  columns,
  contextMenu,
}: DataGridContextMenuProps<TData>) {
  const onContextMenuOpenChange = tableMeta?.onContextMenuOpenChange;
  const selectionState = tableMeta?.selectionState;
  const dataGridRef = tableMeta?.dataGridRef;
  const onDataUpdate = tableMeta?.onDataUpdate;
  const onRowsDelete = tableMeta?.onRowsDelete;
  const onCellsCopy = tableMeta?.onCellsCopy;
  const onCellsCut = tableMeta?.onCellsCut;

  if (!contextMenu.open) return null;

  return (
    <ContextMenu
      columns={columns}
      contextMenu={contextMenu}
      dataGridRef={dataGridRef}
      onCellsCopy={onCellsCopy}
      onCellsCut={onCellsCut}
      onContextMenuOpenChange={onContextMenuOpenChange}
      onDataUpdate={onDataUpdate}
      onRowsDelete={onRowsDelete}
      selectionState={selectionState}
      tableMeta={tableMeta}
    />
  );
}

interface ContextMenuProps<TData extends RowData>
  extends Pick<
      ExtractTableMeta<DataGridFeatures, TData>,
      | "dataGridRef"
      | "onContextMenuOpenChange"
      | "selectionState"
      | "onDataUpdate"
      | "onRowsDelete"
      | "onCellsCopy"
      | "onCellsCut"
      | "readOnly"
    >,
    Required<Pick<ExtractTableMeta<DataGridFeatures, TData>, "contextMenu">> {
  columns: readonly ColumnDef<DataGridFeatures, TData>[];
  tableMeta: ExtractTableMeta<DataGridFeatures, TData>;
}

// kept memo: custom comparator skips re-render when menu is closed; parent
// grid re-renders on every cell interaction (Compiler can't replicate
// open-state gating)
const ContextMenu = memo(ContextMenuImpl, (prev, next) => {
  if (prev.contextMenu.open !== next.contextMenu.open) return false;
  if (!next.contextMenu.open) return true;
  if (prev.contextMenu.x !== next.contextMenu.x) return false;
  if (prev.contextMenu.y !== next.contextMenu.y) return false;

  const prevSize = prev.selectionState?.selectedCells?.size ?? 0;
  const nextSize = next.selectionState?.selectedCells?.size ?? 0;
  if (prevSize !== nextSize) return false;

  return true;
}) as typeof ContextMenuImpl;

function ContextMenuImpl<TData extends RowData>({
  tableMeta,
  columns,
  dataGridRef,
  contextMenu,
  onContextMenuOpenChange,
  selectionState,
  onDataUpdate,
  onRowsDelete,
  onCellsCopy,
  onCellsCut,
}: ContextMenuProps<TData>) {
  const propsRef = useAsRef({
    columns,
    dataGridRef,
    onCellsCopy,
    onCellsCut,
    onDataUpdate,
    onRowsDelete,
    selectionState,
  });

  const triggerStyle = useMemo<CSSProperties>(
    () => ({
      background: "transparent",
      border: "none",
      height: "1px",
      left: `${contextMenu.x}px`,
      margin: 0,
      opacity: 0,
      padding: 0,
      pointerEvents: "none",
      position: "fixed",
      top: `${contextMenu.y}px`,
      width: "1px",
    }),
    [contextMenu.x, contextMenu.y]
  );

  const onContextMenuRootOpenChange = useCallback(
    (open: boolean) => {
      onContextMenuOpenChange?.(open);
      if (!open) {
        propsRef.current.dataGridRef?.current?.focus();
      }
    },
    [onContextMenuOpenChange, propsRef]
  );

  const onCopy = useCallback(() => {
    propsRef.current.onCellsCopy?.();
  }, [propsRef]);

  const onCut = useCallback(() => {
    propsRef.current.onCellsCut?.();
  }, [propsRef]);

  const onClear = useCallback(() => {
    const { selectionState, columns, onDataUpdate } = propsRef.current;

    if (
      !selectionState?.selectedCells ||
      selectionState.selectedCells.size === 0
    )
      return;

    const updates: CellUpdate[] = [];

    for (const cellKey of selectionState.selectedCells) {
      const { rowIndex, columnId } = parseCellKey(cellKey);

      // Get column from columns array
      const column = columns.find((col) => {
        if (col.id) return col.id === columnId;
        if ("accessorKey" in col) return col.accessorKey === columnId;
        return false;
      });
      const cellVariant = column?.meta?.cell?.variant;

      let emptyValue: unknown = "";
      if (cellVariant === "multi-select" || cellVariant === "file") {
        emptyValue = [];
      } else if (cellVariant === "number" || cellVariant === "date") {
        emptyValue = null;
      } else if (cellVariant === "checkbox") {
        emptyValue = false;
      }

      updates.push({ columnId, rowIndex, value: emptyValue });
    }

    onDataUpdate?.(updates);

    toast.success(
      `${updates.length} cell${updates.length === 1 ? "" : "s"} cleared`
    );
  }, [propsRef]);

  const onDelete = useCallback(async () => {
    const { selectionState, onRowsDelete } = propsRef.current;

    if (
      !selectionState?.selectedCells ||
      selectionState.selectedCells.size === 0
    )
      return;

    const rowIndices = new Set<number>();
    for (const cellKey of selectionState.selectedCells) {
      const { rowIndex } = parseCellKey(cellKey);
      rowIndices.add(rowIndex);
    }

    const rowIndicesArray = Array.from(rowIndices).sort((a, b) => a - b);
    const rowCount = rowIndicesArray.length;

    await onRowsDelete?.(rowIndicesArray);

    toast.success(`${rowCount} row${rowCount === 1 ? "" : "s"} deleted`);
  }, [propsRef]);

  return (
    <DropdownMenu
      onOpenChange={onContextMenuRootOpenChange}
      open={contextMenu.open}
    >
      <DropdownMenuTrigger style={triggerStyle} />
      <DropdownMenuContent align="start" className="w-48" data-grid-popover="">
        <DropdownMenuItem onClick={onCopy}>
          <CopyIcon />
          Copy
        </DropdownMenuItem>
        <DropdownMenuItem disabled={tableMeta?.readOnly} onClick={onCut}>
          <ScissorsIcon />
          Cut
        </DropdownMenuItem>
        <DropdownMenuItem disabled={tableMeta?.readOnly} onClick={onClear}>
          <EraserIcon />
          Clear
        </DropdownMenuItem>
        {onRowsDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDelete} variant="destructive">
              <Trash2Icon />
              Delete rows
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
