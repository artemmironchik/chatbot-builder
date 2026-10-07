import type { SortingState } from "@tanstack/react-table";

import type { ExtendedColumnFilter } from "~/components/data/shared/types";

/**
 * In-memory adapter for applying `ExtendedColumnFilter` + TanStack `SortingState`
 * to a plain record array. Mirrors the server-side semantics implemented by the
 * tablecn reference so the same URL state round-trips produce identical results
 * without a backend.
 *
 * Use for showcase demos, prototypes, or small client-side datasets. Swap for a
 * server adapter (Drizzle, etc.) once data volume or auth demands it.
 */

type AnyRecord = Record<string, unknown>;

export function applyAdvancedFilter<TData>(
  row: TData,
  filter: ExtendedColumnFilter<TData>,
  now: number = Date.now(),
  loweredFilterValue?: string
): boolean {
  const raw = (row as unknown as AnyRecord)[filter.id as string];
  const value = filter.value;

  switch (filter.operator) {
    case "iLike": {
      if (typeof raw !== "string" || typeof value !== "string") return false;
      const lowered = loweredFilterValue ?? value.toLowerCase();
      return raw.toLowerCase().includes(lowered);
    }
    case "notILike": {
      if (typeof raw !== "string" || typeof value !== "string") return false;
      const lowered = loweredFilterValue ?? value.toLowerCase();
      return !raw.toLowerCase().includes(lowered);
    }
    case "eq":
      return String(raw) === String(value);
    case "ne":
      return String(raw) !== String(value);
    case "inArray":
      return Array.isArray(value) && value.includes(String(raw));
    case "notInArray":
      return Array.isArray(value) && !value.includes(String(raw));
    case "isEmpty":
      return raw === "" || raw === null || raw === undefined;
    case "isNotEmpty":
      return !(raw === "" || raw === null || raw === undefined);
    case "lt":
    case "lte":
    case "gt":
    case "gte": {
      const rawNum = Number(raw);
      const valueNum = Number(value);
      if (!(Number.isFinite(rawNum) && Number.isFinite(valueNum))) return false;
      if (filter.operator === "lt") return rawNum < valueNum;
      if (filter.operator === "lte") return rawNum <= valueNum;
      if (filter.operator === "gt") return rawNum > valueNum;
      return rawNum >= valueNum;
    }
    case "isBetween": {
      // Incomplete filter → match all (parity with `prisma.ts`, which returns
      // `null` for the same shape so the clause is excluded from WHERE).
      if (!Array.isArray(value)) return true;
      const [a, b] = value;
      const toNumber = (v: unknown): number => {
        if (v instanceof Date) return v.getTime();
        if (typeof v === "number") return v;
        if (typeof v === "string" && v !== "") {
          const n = Number(v);
          if (!Number.isNaN(n)) return n;
          const d = new Date(v).getTime();
          return Number.isNaN(d) ? 0 : d;
        }
        return 0;
      };
      const n = toNumber(raw);
      const lo =
        a === "" || a === undefined ? Number.NEGATIVE_INFINITY : Number(a);
      const hi =
        b === "" || b === undefined ? Number.POSITIVE_INFINITY : Number(b);
      return n >= lo && n <= hi;
    }
    case "isRelativeToToday": {
      // Incomplete filter → match all (parity with `prisma.ts`).
      if (typeof value !== "string" || !value) return true;
      // Explicitly exclude null / undefined dates instead of letting Number(null)→0
      // silently match "0 days ago".
      if (raw == null) return false;
      const targetMs =
        raw instanceof Date
          ? raw.getTime()
          : typeof raw === "string"
            ? new Date(raw).getTime()
            : Number(raw);
      if (Number.isNaN(targetMs)) return false;
      // Diff local-calendar days; raw-ms diff flips across DST and tz midnight.
      const nowDate = new Date(now);
      const targetDate = new Date(targetMs);
      const nowLocalDay = new Date(
        nowDate.getFullYear(),
        nowDate.getMonth(),
        nowDate.getDate()
      ).getTime();
      const targetLocalDay = new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        targetDate.getDate()
      ).getTime();
      const diffDays = Math.round(
        (nowLocalDay - targetLocalDay) / (24 * 60 * 60 * 1000)
      );
      return String(diffDays) === value;
    }
    default:
      return true;
  }
}

export function applyAdvancedFilters<TData>(
  rows: readonly TData[],
  filters: ExtendedColumnFilter<TData>[],
  join: "and" | "or"
): TData[] {
  if (filters.length === 0) return [...rows];
  // Single timestamp snapshot per filter pass — same semantics as a server-side
  // `WHERE created_at >= NOW() - interval` that resolves NOW() once per query.
  const now = Date.now();
  // Pre-compute case-insensitive comparison values for iLike/notILike so we
  // don't lower-case the filter string per row.
  const loweredValues: Array<string | undefined> = filters.map((f) =>
    (f.operator === "iLike" || f.operator === "notILike") &&
    typeof f.value === "string"
      ? f.value.toLowerCase()
      : undefined
  );
  return rows.filter((row) => {
    for (let i = 0; i < filters.length; i++) {
      const f = filters[i];
      if (!f) continue;
      const ok = applyAdvancedFilter(row, f, now, loweredValues[i]);
      if (join === "or" && ok) return true;
      if (join === "and" && !ok) return false;
    }
    return join === "and";
  });
}

export function applyBasicFilter<TData>(
  row: TData,
  key: string,
  value: unknown
): boolean {
  if (value === null || value === undefined || value === "") return true;
  const raw = (row as unknown as AnyRecord)[key];
  if (Array.isArray(value)) {
    if (value.length === 0) return true;
    return value.includes(String(raw));
  }
  if (typeof value === "string") {
    return String(raw).toLowerCase().includes(value.toLowerCase());
  }
  return true;
}

export function applyBasicFilters<TData>(
  rows: TData[],
  filters: Record<string, unknown>
): TData[] {
  return rows.filter((row) =>
    Object.entries(filters).every(([k, v]) => applyBasicFilter(row, k, v))
  );
}

export function applySorts<TData>(
  rows: TData[],
  sorting: SortingState
): TData[] {
  if (sorting.length === 0) return rows;
  return [...rows].sort((a, b) => {
    for (const s of sorting) {
      const av = (a as unknown as AnyRecord)[s.id];
      const bv = (b as unknown as AnyRecord)[s.id];
      if (av === bv) continue;
      let cmp = 0;
      if (av instanceof Date && bv instanceof Date) {
        cmp = av.getTime() - bv.getTime();
      } else if (typeof av === "number" && typeof bv === "number") {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv));
      }
      return s.desc ? -cmp : cmp;
    }
    return 0;
  });
}
