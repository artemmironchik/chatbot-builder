"use client";

import type { BaseUIEvent } from "@base-ui/react/types";
import type {
  CellData,
  ColumnSort,
  Header,
  ReactTable,
  RowData,
  SortDirection,
  SortingState,
} from "@tanstack/react-table";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  EyeOffIcon,
  PinIcon,
  PinOffIcon,
  XIcon,
} from "lucide-react";
import {
  type ComponentProps,
  memo,
  type PointerEvent as ReactPointerEvent,
  useCallback,
} from "react";

import { getColumnVariant } from "~/components/data/grid/utils";
import type { DataGridFeatures } from "~/components/data/shared/features";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/ui/tooltip";

import { cn } from "~/lib/cn";

interface DataGridColumnHeaderProps<
  TData extends RowData,
  TValue extends CellData,
> extends ComponentProps<typeof DropdownMenuTrigger> {
  header: Header<DataGridFeatures, TData, TValue>;
  table: ReactTable<DataGridFeatures, TData>;
}

export function DataGridColumnHeader<
  TData extends RowData,
  TValue extends CellData,
>({
  header,
  table,
  className,
  onPointerDown,
  ...props
}: DataGridColumnHeaderProps<TData, TValue>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const column = header.column;
  const label = column.columnDef.meta?.label
    ? column.columnDef.meta.label
    : typeof column.columnDef.header === "string"
      ? column.columnDef.header
      : column.id;

  const isAnyColumnResizing = table.state.columnResizing.isResizingColumn;

  const cellVariant = column.columnDef.meta?.cell;
  const columnVariant = getColumnVariant(cellVariant?.variant);

  const pinnedPosition = column.getIsPinned();
  const isPinnedLeft = pinnedPosition === "start";
  const isPinnedRight = pinnedPosition === "end";

  const onSortingChange = useCallback(
    (direction: SortDirection) => {
      table.setSorting((prev: SortingState) => {
        const existingSortIndex = prev.findIndex(
          (sort) => sort.id === column.id
        );
        const newSort: ColumnSort = {
          desc: direction === "desc",
          id: column.id,
        };

        if (existingSortIndex >= 0) {
          const updated = [...prev];
          updated[existingSortIndex] = newSort;
          return updated;
        }
        return [...prev, newSort];
      });
    },
    [column.id, table]
  );

  const onSortRemove = useCallback(() => {
    table.setSorting((prev: SortingState) =>
      prev.filter((sort) => sort.id !== column.id)
    );
  }, [column.id, table]);

  const onLeftPin = useCallback(() => {
    column.pin("start");
  }, [column]);

  const onRightPin = useCallback(() => {
    column.pin("end");
  }, [column]);

  const onUnpin = useCallback(() => {
    column.pin(false);
  }, [column]);

  const onTriggerPointerDown = useCallback(
    (event: BaseUIEvent<ReactPointerEvent<HTMLButtonElement>>) => {
      onPointerDown?.(event);
      if (event.defaultPrevented) return;

      if (event.button !== 0) {
        return;
      }
      table.options.meta?.onSelectionClear?.();
    },
    [table.options.meta, onPointerDown]
  );

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className={cn(
            "flex size-full items-center justify-between gap-2 p-2 text-sm transition-colors duration-150 hover:bg-accent/50 data-[state=open]:bg-accent/50 [&_svg]:size-4",
            isAnyColumnResizing && "pointer-events-none",
            className
          )}
          onPointerDown={onTriggerPointerDown}
          {...props}
        >
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            {columnVariant && (
              <TooltipProvider delay={100}>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <columnVariant.icon className="size-3.5 shrink-0 text-muted-foreground" />
                    }
                  />
                  <TooltipContent side="top">
                    <p>{columnVariant.label}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            <span className="truncate">{label}</span>
          </div>
          <ChevronDownIcon className="shrink-0 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-60"
          indicator="end"
          sideOffset={0}
        >
          {column.getCanSort() && (
            <>
              <DropdownMenuCheckboxItem
                checked={column.getIsSorted() === "asc"}
                onClick={() => onSortingChange("asc")}
              >
                <ChevronUpIcon />
                Sort asc
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={column.getIsSorted() === "desc"}
                onClick={() => onSortingChange("desc")}
              >
                <ChevronDownIcon />
                Sort desc
              </DropdownMenuCheckboxItem>
              {column.getIsSorted() && (
                <DropdownMenuItem onClick={onSortRemove}>
                  <XIcon />
                  Remove sort
                </DropdownMenuItem>
              )}
            </>
          )}
          {column.getCanPin() && (
            <>
              {column.getCanSort() && <DropdownMenuSeparator />}

              {isPinnedLeft ? (
                <DropdownMenuItem onClick={onUnpin}>
                  <PinOffIcon />
                  Unpin from left
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={onLeftPin}>
                  <PinIcon />
                  Pin to left
                </DropdownMenuItem>
              )}
              {isPinnedRight ? (
                <DropdownMenuItem onClick={onUnpin}>
                  <PinOffIcon />
                  Unpin from right
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={onRightPin}>
                  <PinIcon />
                  Pin to right
                </DropdownMenuItem>
              )}
            </>
          )}
          {column.getCanHide() && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
                <EyeOffIcon />
                Hide column
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {header.column.getCanResize() && (
        <DataGridColumnResizer header={header} label={label} table={table} />
      )}
    </>
  );
}

// kept memo: custom comparator gates re-render on column-size + resize state
// only; without it every grid update would re-render every resizer (Compiler
// can't replicate the per-column equality logic)
const DataGridColumnResizer = memo(DataGridColumnResizerImpl, (prev, next) => {
  const prevColumn = prev.header.column;
  const nextColumn = next.header.column;

  if (
    prevColumn.getIsResizing() !== nextColumn.getIsResizing() ||
    prevColumn.getSize() !== nextColumn.getSize()
  ) {
    return false;
  }

  if (prev.label !== next.label) return false;

  return true;
}) as typeof DataGridColumnResizerImpl;

interface DataGridColumnResizerProps<
  TData extends RowData,
  TValue extends CellData,
> extends DataGridColumnHeaderProps<TData, TValue> {
  label: string;
}

function DataGridColumnResizerImpl<
  TData extends RowData,
  TValue extends CellData,
>({ header, table, label }: DataGridColumnResizerProps<TData, TValue>) {
  const defaultColumnDef = table.getDefaultColumnDef();

  const onDoubleClick = useCallback(() => {
    header.column.resetSize();
  }, [header.column]);

  return (
    <div
      aria-label={`Resize ${label} column`}
      aria-orientation="vertical"
      aria-valuemax={defaultColumnDef.maxSize}
      aria-valuemin={defaultColumnDef.minSize}
      aria-valuenow={header.column.getSize()}
      className={cn(
        // Layout & Size
        "absolute -inset-e-px top-0 z-50 h-full w-0.5",
        // Shape & Border
        "cursor-ew-resize touch-none select-none bg-border outline-hidden",
        // Transitions
        "transition-opacity",
        // Pseudo-elements — wider invisible hit target
        "after:absolute after:inset-s-1/2 after:inset-y-0 after:h-full after:w-4.5",
        "after:-translate-x-1/2 after:content-['']",
        // Hover state
        "hover:bg-primary",
        // Focus state
        "focus-visible:bg-primary",
        // Resizing state
        header.column.getIsResizing()
          ? "bg-primary"
          : "opacity-0 hover:opacity-100"
      )}
      onDoubleClick={onDoubleClick}
      onMouseDown={header.getResizeHandler()}
      onTouchStart={header.getResizeHandler()}
      role="separator"
      tabIndex={0}
    />
  );
}
