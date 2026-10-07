import type { CellData, Column, RowData, Table } from "@tanstack/react-table";
import {
  BaselineIcon,
  CalendarIcon,
  CheckSquareIcon,
  FileArchiveIcon,
  FileAudioIcon,
  FileIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileVideoIcon,
  HashIcon,
  LinkIcon,
  ListChecksIcon,
  ListIcon,
  PresentationIcon,
  TextInitialIcon,
} from "lucide-react";
import type { ComponentType, ReactNode, RefObject, SVGProps } from "react";

import type {
  CellOpts,
  CellPosition,
  FileCellData,
  RowHeightValue,
} from "~/components/data/grid/types";
import type { DataGridFeatures } from "~/components/data/shared/features";

export function flexRender<TProps extends object>(
  Comp: ((props: TProps) => ReactNode) | string | undefined,
  props: TProps
): ReactNode {
  if (typeof Comp === "string") {
    return Comp;
  }
  return Comp?.(props);
}

export function isFileCellData(item: unknown): item is FileCellData {
  return (
    !!item &&
    typeof item === "object" &&
    "id" in item &&
    "name" in item &&
    "size" in item &&
    "type" in item
  );
}

export function matchSelectOption(
  value: string,
  options: { value: string; label: ReactNode }[]
): string | undefined {
  const lower = value.toLowerCase();
  return options.find(
    (o) =>
      o.value === value ||
      o.value.toLowerCase() === lower ||
      String(o.label).toLowerCase() === lower
  )?.value;
}

export function getCellKey(rowIndex: number, columnId: string) {
  return `${rowIndex}:${columnId}`;
}

export function parseCellKey(cellKey: string): Required<CellPosition> {
  // Split on the FIRST colon only; column ids may legitimately contain ":".
  const idx = cellKey.indexOf(":");
  if (idx === -1) return { columnId: "", rowIndex: 0 };
  const rowIndexStr = cellKey.slice(0, idx);
  const columnId = cellKey.slice(idx + 1);
  if (rowIndexStr && columnId) {
    const rowIndex = Number.parseInt(rowIndexStr, 10);
    if (!Number.isNaN(rowIndex)) {
      return { columnId, rowIndex };
    }
  }
  return { columnId: "", rowIndex: 0 };
}

export function getRowHeightValue(rowHeight: RowHeightValue): number {
  const rowHeightMap: Record<RowHeightValue, number> = {
    "extra-tall": 96,
    medium: 56,
    short: 36,
    tall: 76,
  };

  return rowHeightMap[rowHeight];
}

export function getLineCount(rowHeight: RowHeightValue): number {
  const lineCountMap: Record<RowHeightValue, number> = {
    "extra-tall": 4,
    medium: 2,
    short: 1,
    tall: 3,
  };

  return lineCountMap[rowHeight];
}

export function getColumnBorderVisibility<TData extends RowData>(params: {
  column: Column<DataGridFeatures, TData, CellData>;
  nextColumn?: Column<DataGridFeatures, TData, CellData>;
  isLastColumn: boolean;
}): {
  showEndBorder: boolean;
  showStartBorder: boolean;
} {
  const { column, nextColumn, isLastColumn } = params;

  const isPinned = column.getIsPinned();
  const isFirstRightPinnedColumn =
    isPinned === "end" && column.getIsFirstColumn("end");
  const isLastRightPinnedColumn =
    isPinned === "end" && column.getIsLastColumn("end");

  const nextIsPinned = nextColumn?.getIsPinned();
  const isBeforeRightPinned =
    nextIsPinned === "end" && nextColumn?.getIsFirstColumn("end");

  const showEndBorder =
    !isBeforeRightPinned && (isLastColumn || !isLastRightPinnedColumn);

  const showStartBorder = isFirstRightPinnedColumn;

  return {
    showEndBorder,
    showStartBorder,
  };
}

export function getScrollDirection(
  direction: string
): "left" | "right" | "home" | "end" | undefined {
  if (
    direction === "left" ||
    direction === "right" ||
    direction === "home" ||
    direction === "end"
  ) {
    return direction as "left" | "right" | "home" | "end";
  }
  if (direction === "pageleft") return "left";
  if (direction === "pageright") return "right";
}

export function scrollCellIntoView<TData extends RowData>(params: {
  container: HTMLDivElement;
  targetCell: HTMLDivElement;
  tableRef: RefObject<Table<DataGridFeatures, TData> | null>;
  viewportOffset: number;
  direction?: "left" | "right" | "home" | "end";
}): void {
  const { container, targetCell, tableRef, direction, viewportOffset } = params;

  const containerRect = container.getBoundingClientRect();
  const cellRect = targetCell.getBoundingClientRect();

  const currentTable = tableRef.current;
  const leftPinnedColumns = currentTable?.getStartVisibleLeafColumns() ?? [];
  const rightPinnedColumns = currentTable?.getEndVisibleLeafColumns() ?? [];

  const leftPinnedWidth = leftPinnedColumns.reduce(
    (sum, c) => sum + c.getSize(),
    0
  );
  const rightPinnedWidth = rightPinnedColumns.reduce(
    (sum, c) => sum + c.getSize(),
    0
  );

  const viewportLeft = containerRect.left + leftPinnedWidth + viewportOffset;
  const viewportRight = containerRect.right - rightPinnedWidth - viewportOffset;

  const isFullyVisible =
    cellRect.left >= viewportLeft && cellRect.right <= viewportRight;

  if (isFullyVisible) return;

  const isClippedLeft = cellRect.left < viewportLeft;
  const isClippedRight = cellRect.right > viewportRight;

  let scrollDelta = 0;

  if (direction) {
    const shouldScrollRight = direction === "right" || direction === "end";

    if (shouldScrollRight) {
      scrollDelta = cellRect.right - viewportRight;
    } else {
      scrollDelta = -(viewportLeft - cellRect.left);
    }
  } else if (isClippedRight) {
    scrollDelta = cellRect.right - viewportRight;
  } else if (isClippedLeft) {
    scrollDelta = -(viewportLeft - cellRect.left);
  }

  container.scrollLeft += scrollDelta;
}

function countTabs(s: string): number {
  let n = 0;
  for (let i = 0; i < s.length; i++) if (s[i] === "\t") n++;
  return n;
}

export function parseTsv(
  text: string,
  fallbackColumnCount: number
): string[][] {
  if (text.startsWith('"') || text.includes('\t"')) {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentField = "";
    let inQuotes = false;
    let i = 0;

    while (i < text.length) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (inQuotes) {
        if (char === '"' && nextChar === '"') {
          currentField += '"';
          i += 2;
        } else if (char === '"') {
          inQuotes = false;
          i++;
        } else {
          currentField += char;
          i++;
        }
      } else if (char === '"' && currentField === "") {
        inQuotes = true;
        i++;
      } else if (char === "\t") {
        currentRow.push(currentField);
        currentField = "";
        i++;
      } else if (char === "\n") {
        currentRow.push(currentField);
        if (currentRow.length > 1 || currentRow.some((f) => f.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = "";
        i++;
      } else if (char === "\r" && nextChar === "\n") {
        currentRow.push(currentField);
        if (currentRow.length > 1 || currentRow.some((f) => f.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = "";
        i += 2;
      } else {
        currentField += char;
        i++;
      }
    }

    currentRow.push(currentField);
    if (currentRow.length > 1 || currentRow.some((f) => f.length > 0)) {
      rows.push(currentRow);
    }

    return rows;
  }

  // Handle Windows CRLF and lone CR; the simpler tab-heuristic path below
  // fed `\r`-suffixed strings into countTabs / row pushes on Windows clipboard.
  const lines = text.split(/\r?\n/);
  let maxTabCount = 0;
  for (const line of lines) {
    const n = countTabs(line);
    if (n > maxTabCount) maxTabCount = n;
  }
  const columnCount = maxTabCount > 0 ? maxTabCount + 1 : fallbackColumnCount;
  if (columnCount <= 0) return [];

  const expectedTabCount = columnCount - 1;
  const rows: string[][] = [];
  let buf = "";
  let bufTabCount = 0;

  for (const line of lines) {
    const tc = countTabs(line);

    if (tc === expectedTabCount) {
      if (buf && bufTabCount === expectedTabCount) rows.push(buf.split("\t"));
      buf = "";
      bufTabCount = 0;
      rows.push(line.split("\t"));
    } else {
      buf = buf ? `${buf}\n${line}` : line;
      bufTabCount += tc;
      if (bufTabCount === expectedTabCount) {
        rows.push(buf.split("\t"));
        buf = "";
        bufTabCount = 0;
      }
    }
  }

  if (buf && bufTabCount === expectedTabCount) rows.push(buf.split("\t"));

  return rows.length > 0
    ? rows
    : lines.filter((l) => l.length > 0).map((l) => l.split("\t"));
}

export function isInPopover(element: unknown): boolean {
  if (!(element instanceof Element)) return false;

  return (
    element.closest("[data-grid-cell-editor]") !== null ||
    element.closest("[data-grid-popover]") !== null ||
    element.closest("[data-slot='popover-popup']") !== null ||
    element.closest("[data-slot='menu-popup']") !== null ||
    element.closest("[role='dialog']") !== null
  );
}

export function getColumnVariant(variant?: CellOpts["variant"]): {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
} | null {
  switch (variant) {
    case "short-text":
      return { icon: BaselineIcon, label: "Short text" };
    case "long-text":
      return { icon: TextInitialIcon, label: "Long text" };
    case "number":
      return { icon: HashIcon, label: "Number" };
    case "url":
      return { icon: LinkIcon, label: "URL" };
    case "checkbox":
      return { icon: CheckSquareIcon, label: "Checkbox" };
    case "select":
      return { icon: ListIcon, label: "Select" };
    case "multi-select":
      return { icon: ListChecksIcon, label: "Multi-select" };
    case "date":
      return { icon: CalendarIcon, label: "Date" };
    case "file":
      return { icon: FileIcon, label: "File" };
    default:
      return null;
  }
}

export function getEmptyCellValue(
  variant: CellOpts["variant"] | undefined
): unknown {
  if (variant === "multi-select" || variant === "file") return [];
  if (variant === "number" || variant === "date") return null;
  if (variant === "checkbox") return false;
  return "";
}

export function getUrlHref(urlString: string): string {
  if (!urlString || urlString.trim() === "") return "";

  const trimmed = urlString.trim();

  // Reject protocol-relative refs (`//evil.com`) — prepending `http://` would
  // turn them into open-redirect-equivalent navigations.
  if (trimmed.startsWith("//")) {
    return "";
  }

  const candidate =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : `http://${trimmed}`;

  // Strict parse + http(s) allowlist; rejects javascript:, data:, file:, etc.
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return candidate;
  } catch {
    return "";
  }
}

export function parseLocalDate(dateStr: unknown): Date | null {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return dateStr;
  if (typeof dateStr !== "string") return null;
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!(year && month && day)) return null;
  const date = new Date(year, month - 1, day);
  // Verify date wasn't auto-corrected (e.g. Feb 30 -> Mar 1)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0 || !Number.isFinite(bytes)) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(
    sizes.length - 1,
    Math.floor(Math.log(bytes) / Math.log(k))
  );
  return `${Number.parseFloat((bytes / k ** i).toFixed(1))} ${sizes[i]}`;
}

export function getFileIcon(
  type: string
): ComponentType<SVGProps<SVGSVGElement>> {
  if (type.startsWith("image/")) return FileImageIcon;
  if (type.startsWith("video/")) return FileVideoIcon;
  if (type.startsWith("audio/")) return FileAudioIcon;
  if (type.includes("pdf")) return FileTextIcon;
  if (type.includes("zip") || type.includes("rar")) return FileArchiveIcon;
  if (
    type.includes("word") ||
    type.includes("document") ||
    type.includes("doc")
  )
    return FileTextIcon;
  if (type.includes("sheet") || type.includes("excel") || type.includes("xls"))
    return FileSpreadsheetIcon;
  if (
    type.includes("presentation") ||
    type.includes("powerpoint") ||
    type.includes("ppt")
  )
    return PresentationIcon;
  return FileIcon;
}
