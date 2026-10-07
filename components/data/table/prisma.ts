import type { SortingState } from "@tanstack/react-table";

import type { ExtendedColumnFilter } from "~/components/data/shared/types";

/**
 * Prisma adapter for `ExtendedColumnFilter` + TanStack `SortingState`.
 *
 * Returns plain objects shaped like Prisma's `WhereInput` / `OrderByInput`.
 * Callers cast at the call site — no `@prisma/client` peer dependency:
 *
 * ```ts
 * import { buildPrismaWhere, buildPrismaOrderBy } from "~/data-table/prisma";
 *
 * // Always pass an allowlist intersected with the model's known columns —
 * // filter / sort ids arrive from URL state and would otherwise let an
 * // attacker reference arbitrary fields (incl. private ones).
 * const validIds = new Set(["title", "status", "priority", "createdAt"] as const);
 * const where = buildPrismaWhere(filters, join, validIds) as Prisma.TaskWhereInput;
 * const orderBy = buildPrismaOrderBy(sorting, validIds) as Prisma.TaskOrderByWithRelationInput[];
 * prisma.task.findMany({ where, orderBy, skip, take });
 * ```
 *
 * Operator vocabulary matches the tablecn URL state parser. Caveats:
 * - String operators emit `mode: "insensitive"` (Postgres + MongoDB only). Drop
 *   `mode` or pre-lowercase for MySQL/SQLite.
 * - `isEmpty` / `isNotEmpty` only check `null`, not empty strings. Override at
 *   the call site if you need both-semantics parity with the in-memory adapter.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

export type PrismaWhereClause = {
  AND?: PrismaWhereClause[];
  NOT?: PrismaWhereClause;
  OR?: PrismaWhereClause[];
  [field: string]: unknown;
};

export type PrismaOrderByClause = Record<string, "asc" | "desc">;

function buildFilterClause<TData>(
  filter: ExtendedColumnFilter<TData>,
  validIds: ReadonlySet<string>,
  now: number
): PrismaWhereClause | null {
  const field = filter.id as string;
  if (!validIds.has(field)) return null;
  const value = filter.value;

  switch (filter.operator) {
    case "iLike":
      if (typeof value !== "string" || !value) return null;
      return { [field]: { contains: value, mode: "insensitive" } };

    case "notILike":
      if (typeof value !== "string" || !value) return null;
      return {
        NOT: { [field]: { contains: value, mode: "insensitive" } },
      };

    case "eq":
      return { [field]: { equals: value } };

    case "ne":
      return { [field]: { not: value } };

    case "inArray":
      if (!Array.isArray(value) || value.length === 0) return null;
      return { [field]: { in: value } };

    case "notInArray":
      if (!Array.isArray(value) || value.length === 0) return null;
      return { [field]: { notIn: value } };

    case "isEmpty":
      return { [field]: null };

    case "isNotEmpty":
      return { [field]: { not: null } };

    case "lt":
      return { [field]: { lt: coerceScalar(value) } };
    case "lte":
      return { [field]: { lte: coerceScalar(value) } };
    case "gt":
      return { [field]: { gt: coerceScalar(value) } };
    case "gte":
      return { [field]: { gte: coerceScalar(value) } };

    case "isBetween": {
      if (!Array.isArray(value)) return null;
      const [a, b] = value;
      const lo = isEmptyBound(a) ? undefined : coerceScalar(a);
      const hi = isEmptyBound(b) ? undefined : coerceScalar(b);
      if (lo === undefined && hi === undefined) return null;
      const range: Record<string, unknown> = {};
      if (lo !== undefined) range.gte = lo;
      if (hi !== undefined) range.lte = hi;
      return { [field]: range };
    }

    case "isRelativeToToday": {
      if (typeof value !== "string" || !value) return null;
      const n = Number(value);
      if (Number.isNaN(n)) return null;
      // Match the in-memory adapter's ±12-hour tolerance around `n` days ago.
      const center = now - n * DAY_MS;
      return {
        [field]: {
          gte: new Date(center - DAY_MS / 2),
          lte: new Date(center + DAY_MS / 2),
        },
      };
    }

    default:
      return null;
  }
}

function isEmptyBound(v: unknown): boolean {
  return v === "" || v === null || v === undefined;
}

function coerceScalar(value: unknown): number | Date | string {
  if (value instanceof Date) return value;
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    if (value === "") return value;
    const n = Number(value);
    if (!Number.isNaN(n)) return n;
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d;
    return value;
  }
  return String(value);
}

export function buildPrismaWhere<TData>(
  filters: ExtendedColumnFilter<TData>[],
  join: "and" | "or",
  validIds: ReadonlySet<string>,
  now: number = Date.now()
): PrismaWhereClause {
  // An empty allowlist would silently drop every filter and return all rows,
  // which is almost never intended. Force callers to declare it explicitly.
  if (validIds.size === 0) {
    throw new Error(
      "buildPrismaWhere: `validIds` must declare at least one allowed column."
    );
  }
  const clauses = filters
    .map((f) => buildFilterClause(f, validIds, now))
    .filter((c): c is PrismaWhereClause => c !== null);

  if (clauses.length === 0) return {};
  if (clauses.length === 1) return clauses[0] as PrismaWhereClause;

  return join === "or" ? { OR: clauses } : { AND: clauses };
}

export function buildPrismaOrderBy(
  sorting: SortingState,
  validIds: ReadonlySet<string>
): PrismaOrderByClause[] {
  if (validIds.size === 0) {
    throw new Error(
      "buildPrismaOrderBy: `validIds` must declare at least one allowed column."
    );
  }
  return sorting
    .filter((s) => validIds.has(s.id))
    .map((s) => ({ [s.id]: s.desc ? "desc" : "asc" }));
}
