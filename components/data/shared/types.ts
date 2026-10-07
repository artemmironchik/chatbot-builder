import type { ColumnSort, Row, RowData } from "@tanstack/react-table";

import type { DataTableConfig } from "~/components/data/shared/config";
import type { DataTableFeatures } from "~/components/data/shared/features";
import type { FilterItemSchema } from "~/components/data/shared/schemas";

// The `TableMeta`/`ColumnMeta` shapes that lived here as a `declare module` augmentation now live in the `tableMeta`/`columnMeta` slots of `dataTableFeatures` in `~/components/data/shared/features`. v9 resolves those slots ahead of the global interfaces, so a `declare module` block here would be silently ignored for any table built with a concrete feature set.

export interface QueryKeys {
  filters: string;
  joinOperator: string;
  page: string;
  perPage: string;
  sort: string;
}

export type FilterOperator = DataTableConfig["operators"][number];
export type FilterVariant = DataTableConfig["filterVariants"][number];
export type JoinOperator = DataTableConfig["joinOperators"][number];

export interface ExtendedColumnSort<TData> extends Omit<ColumnSort, "id"> {
  id: Extract<keyof TData, string>;
}

export interface ExtendedColumnFilter<TData> extends FilterItemSchema {
  id: Extract<keyof TData, string>;
}

export interface DataTableRowAction<TData extends RowData> {
  row: Row<DataTableFeatures, TData>;
  variant: "update" | "delete";
}
