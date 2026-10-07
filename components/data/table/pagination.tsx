// TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but these components still read table getters (`table.state`, `getFilteredRowModel()`, `row.getIsSelected()`) through props whose identity does not change when that state does — the Compiler would memoize the read and render stale UI.
"use no memo";

import type { ReactTable, RowData } from "@tanstack/react-table";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";
import { type ComponentProps, useId } from "react";

import type { DataTableFeatures } from "~/components/data/shared/features";

import { Button } from "~/ui/button";
import { Label } from "~/ui/label";
import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationItem,
} from "~/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";

import { cn } from "~/lib/cn";

interface DataTablePaginationProps<TData extends RowData>
  extends ComponentProps<"div"> {
  pageSizeOptions?: number[];
  table: ReactTable<DataTableFeatures, TData>;
}

export function DataTablePagination<TData extends RowData>({
  table,
  pageSizeOptions = [10, 20, 30, 40, 50],
  className,
  ...props
}: DataTablePaginationProps<TData>) {
  const pageSizeId = useId();

  return (
    <div
      className={cn(
        "flex w-full flex-col-reverse items-center justify-between gap-4 overflow-auto p-1 sm:flex-row sm:gap-8",
        className
      )}
      {...props}
    >
      <div className="flex-1 whitespace-nowrap text-muted-foreground text-sm">
        {table.getFilteredSelectedRowModel().rows.length} of{" "}
        {table.getFilteredRowModel().rows.length} row(s) selected.
      </div>
      <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:gap-6 lg:gap-8">
        <div className="flex items-center gap-2">
          <Label className="whitespace-nowrap" htmlFor={pageSizeId}>
            Rows per page
          </Label>
          <Select
            modal={false}
            onValueChange={(value) => {
              table.setPageSize(Number(value));
            }}
            value={`${table.state.pagination.pageSize}`}
          >
            <SelectTrigger className="w-18" id={pageSizeId} size="sm">
              <SelectValue placeholder={table.state.pagination.pageSize} />
            </SelectTrigger>
            <SelectContent indicator="end" side="top">
              {pageSizeOptions.map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-center font-medium text-sm">
          Page {table.state.pagination.pageIndex + 1} of {table.getPageCount()}
        </div>
        <Pagination className="mx-0 w-auto">
          <PaginationContent className="gap-2">
            <PaginationItem>
              <PaginationButton
                aria-label="Go to first page"
                className="hidden lg:flex"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.setPageIndex(0)}
                render={<Button size="sm" variant="outline" />}
              >
                <ChevronsLeftIcon />
              </PaginationButton>
            </PaginationItem>
            <PaginationItem>
              <PaginationButton
                aria-label="Go to previous page"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
                render={<Button size="sm" variant="outline" />}
              >
                <ChevronLeftIcon />
              </PaginationButton>
            </PaginationItem>
            <PaginationItem>
              <PaginationButton
                aria-label="Go to next page"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
                render={<Button size="sm" variant="outline" />}
              >
                <ChevronRightIcon />
              </PaginationButton>
            </PaginationItem>
            <PaginationItem>
              <PaginationButton
                aria-label="Go to last page"
                className="hidden lg:flex"
                disabled={!table.getCanNextPage()}
                onClick={() =>
                  table.setPageIndex(Math.max(0, table.getPageCount() - 1))
                }
                render={<Button size="sm" variant="outline" />}
              >
                <ChevronsRightIcon />
              </PaginationButton>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
