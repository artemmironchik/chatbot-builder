import type { RowData, useTable } from "@tanstack/react-table";
import type { Virtualizer } from "@tanstack/react-virtual";
import { type RefObject, useCallback, useMemo } from "react";

import type { DataGridStore } from "~/components/data/grid/hooks/_store";
import { useStore } from "~/components/data/grid/hooks/_store";
import type { CellPosition } from "~/components/data/grid/types";
import { getCellKey } from "~/components/data/grid/utils";
import type { DataGridFeatures } from "~/components/data/shared/features";

import { useDebouncedCallback } from "~/hooks/use-debounced-callback";

const SEARCH_DEBOUNCE_MS = 200;

interface UseDataGridSearchParams<TData extends RowData> {
  columnIds: string[];
  dataGridRef: RefObject<HTMLDivElement | null>;
  focusCell: (rowIndex: number, columnId: string) => void;
  rowVirtualizerRef: RefObject<Virtualizer<HTMLDivElement, Element> | null>;
  store: DataGridStore;
  tableRef: RefObject<ReturnType<
    typeof useTable<DataGridFeatures, TData>
  > | null>;
}

export function useDataGridSearch<TData extends RowData>({
  columnIds,
  dataGridRef,
  focusCell,
  rowVirtualizerRef,
  store,
  tableRef,
}: UseDataGridSearchParams<TData>) {
  // TanStack Virtual 3.14.9 is not React Compiler safe: its fix is the opt-in `directDomUpdates` option, which this version does not ship. TanStack Table no longer needs a carve-out (TanStack/table#5567 fixed in v9). See: https://github.com/TanStack/virtual/issues/736
  "use no memo";

  const searchQuery = useStore(store, (state) => state.searchQuery);
  const searchMatches = useStore(store, (state) => state.searchMatches);
  const matchIndex = useStore(store, (state) => state.matchIndex);
  const searchOpen = useStore(store, (state) => state.searchOpen);

  const onSearchOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        store.setState("searchOpen", true);
        return;
      }

      const currentState = store.getState();
      const currentMatch =
        currentState.matchIndex >= 0 &&
        currentState.searchMatches[currentState.matchIndex];

      store.batch(() => {
        store.setState("searchOpen", false);
        store.setState("searchQuery", "");
        store.setState("searchMatches", []);
        store.setState("matchIndex", -1);

        if (currentMatch) {
          store.setState("focusedCell", {
            columnId: currentMatch.columnId,
            rowIndex: currentMatch.rowIndex,
          });
        }
      });

      if (
        dataGridRef.current &&
        document.activeElement !== dataGridRef.current
      ) {
        dataGridRef.current.focus();
      }
    },
    [store, dataGridRef]
  );

  const onSearchImpl = useCallback(
    (query: string) => {
      const matches: CellPosition[] = [];
      const currentTable = tableRef.current;
      const rows = currentTable?.getRowModel().rows ?? [];

      const lowerQuery = query.toLowerCase();
      const columnIdSet = new Set(columnIds);

      for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
        const row = rows[rowIndex];
        if (!row) continue;

        for (const cell of row.getVisibleCells()) {
          const columnId = cell.column.id;
          if (!columnIdSet.has(columnId)) continue;

          const value = cell.getValue();
          const stringValue = String(value ?? "").toLowerCase();

          if (stringValue.includes(lowerQuery)) {
            matches.push({ columnId, rowIndex });
          }
        }
      }

      // Stable-ref guard: if new matches are content-equal (same length and
      // same (rowIndex, columnId) tuples in order) to previous, reuse the
      // previous array reference so downstream identity checks short-circuit.
      const prevMatches = store.getState().searchMatches;
      let nextMatches = matches;
      if (prevMatches.length === matches.length) {
        let same = true;
        for (let i = 0; i < matches.length; i++) {
          const a = matches[i];
          const b = prevMatches[i];
          if (
            !(a && b) ||
            a.rowIndex !== b.rowIndex ||
            a.columnId !== b.columnId
          ) {
            same = false;
            break;
          }
        }
        if (same) nextMatches = prevMatches;
      }

      store.batch(() => {
        store.setState("searchMatches", nextMatches);
        store.setState("matchIndex", nextMatches.length > 0 ? 0 : -1);
      });

      if (nextMatches.length > 0 && nextMatches[0]) {
        const firstMatch = nextMatches[0];
        rowVirtualizerRef.current?.scrollToIndex(firstMatch.rowIndex, {
          align: "center",
        });
      }
    },
    [columnIds, store, rowVirtualizerRef, tableRef]
  );

  const debouncedSearch = useDebouncedCallback(
    onSearchImpl,
    SEARCH_DEBOUNCE_MS
  );

  // Empty-query path clears immediately so the user sees stale matches
  // disappear the moment they backspace; only the heavy iteration is debounced.
  const onSearch = useCallback(
    (query: string) => {
      if (!query.trim()) {
        store.batch(() => {
          store.setState("searchMatches", []);
          store.setState("matchIndex", -1);
        });
        return;
      }
      debouncedSearch(query);
    },
    [store, debouncedSearch]
  );

  const onSearchQueryChange = useCallback(
    (query: string) => store.setState("searchQuery", query),
    [store]
  );

  const onNavigateToPrevMatch = useCallback(() => {
    const currentState = store.getState();
    if (currentState.searchMatches.length === 0) return;

    const prevIndex =
      currentState.matchIndex - 1 < 0
        ? currentState.searchMatches.length - 1
        : currentState.matchIndex - 1;
    const match = currentState.searchMatches[prevIndex];

    if (match) {
      rowVirtualizerRef.current?.scrollToIndex(match.rowIndex, {
        align: "center",
      });

      requestAnimationFrame(() => {
        store.setState("matchIndex", prevIndex);
        requestAnimationFrame(() => {
          focusCell(match.rowIndex, match.columnId);
        });
      });
    }
  }, [store, focusCell, rowVirtualizerRef]);

  const onNavigateToNextMatch = useCallback(() => {
    const currentState = store.getState();
    if (currentState.searchMatches.length === 0) return;

    const nextIndex =
      (currentState.matchIndex + 1) % currentState.searchMatches.length;
    const match = currentState.searchMatches[nextIndex];

    if (match) {
      rowVirtualizerRef.current?.scrollToIndex(match.rowIndex, {
        align: "center",
      });

      requestAnimationFrame(() => {
        store.setState("matchIndex", nextIndex);
        requestAnimationFrame(() => {
          focusCell(match.rowIndex, match.columnId);
        });
      });
    }
  }, [store, focusCell, rowVirtualizerRef]);

  const searchMatchSet = useMemo(
    () => new Set(searchMatches.map((m) => getCellKey(m.rowIndex, m.columnId))),
    [searchMatches]
  );

  const isSearchMatch = useCallback(
    (rowIndex: number, columnId: string) =>
      searchMatchSet.has(getCellKey(rowIndex, columnId)),
    [searchMatchSet]
  );

  const isActiveSearchMatch = useCallback(
    (rowIndex: number, columnId: string) => {
      const currentState = store.getState();
      if (currentState.matchIndex < 0) return false;
      const currentMatch = currentState.searchMatches[currentState.matchIndex];
      return (
        currentMatch?.rowIndex === rowIndex &&
        currentMatch?.columnId === columnId
      );
    },
    [store]
  );

  // Compute search match data for targeted row re-renders
  // Maps rowIndex -> Set of columnIds that have matches in that row
  const searchMatchesByRow = useMemo(() => {
    if (searchMatches.length === 0) return null;
    const rowMap = new Map<number, Set<string>>();
    for (const match of searchMatches) {
      let columnSet = rowMap.get(match.rowIndex);
      if (!columnSet) {
        columnSet = new Set<string>();
        rowMap.set(match.rowIndex, columnSet);
      }
      columnSet.add(match.columnId);
    }
    return rowMap;
  }, [searchMatches]);

  const activeSearchMatch = useMemo<CellPosition | null>(() => {
    if (matchIndex < 0 || searchMatches.length === 0) return null;
    return searchMatches[matchIndex] ?? null;
  }, [searchMatches, matchIndex]);

  return {
    activeSearchMatch,
    isActiveSearchMatch,
    isSearchMatch,
    matchIndex,
    onNavigateToNextMatch,
    onNavigateToPrevMatch,
    onSearch,
    onSearchOpenChange,
    onSearchQueryChange,
    searchMatches,
    searchMatchesByRow,
    searchOpen,
    searchQuery,
  };
}
