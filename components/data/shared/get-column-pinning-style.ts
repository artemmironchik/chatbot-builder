import type { ColumnPinningPosition } from "@tanstack/react-table";
import type { CSSProperties } from "react";

/**
 * The slice of the v9 column API this helper needs. Structural rather than `Column<TFeatures, …>` because both DataTable and DataGrid call it with their own feature sets, and those produce nominally different `Column` types even though the pinning/sizing/ordering modules behind these methods are identical in both.
 *
 * `getIsFirstColumn`/`getIsLastColumn` come from `columnOrderingFeature`; the rest from `columnPinningFeature` and `columnSizingFeature`.
 */
type PinnableColumn = {
  getAfter: (position?: ColumnPinningPosition | "center") => number;
  getIsFirstColumn: (position?: ColumnPinningPosition | "center") => boolean;
  getIsLastColumn: (position?: ColumnPinningPosition | "center") => boolean;
  getIsPinned: () => ColumnPinningPosition;
  getSize: () => number;
  getStart: (position?: ColumnPinningPosition | "center") => number;
};

/**
 * Sticky-column styling shared by `data-table` and `data-grid`. Both packages used to ship near-identical local copies; this is the canonical impl.
 *
 * v9 renamed the pinning positions from `left`/`right` to `start`/`end`; the CSS properties below stay `left`/`right` because they are physical box-model offsets, not the logical pin position.
 */
export function getColumnPinningStyle({
  column,
  withBorder = false,
}: {
  column: PinnableColumn;
  withBorder?: boolean;
}): CSSProperties {
  const isPinned = column.getIsPinned();
  const isLastLeftPinnedColumn =
    isPinned === "start" && column.getIsLastColumn("start");
  const isFirstRightPinnedColumn =
    isPinned === "end" && column.getIsFirstColumn("end");

  return {
    background: "var(--background)",
    boxShadow: withBorder
      ? isLastLeftPinnedColumn
        ? "-4px 0 4px -4px var(--border) inset"
        : isFirstRightPinnedColumn
          ? "4px 0 4px -4px var(--border) inset"
          : undefined
      : undefined,
    left: isPinned === "start" ? `${column.getStart("start")}px` : undefined,
    opacity: isPinned ? 0.97 : 1,
    position: isPinned ? "sticky" : "relative",
    right: isPinned === "end" ? `${column.getAfter("end")}px` : undefined,
    width: column.getSize(),
    zIndex: isPinned ? 1 : undefined,
  };
}
