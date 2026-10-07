import { useHotkeys } from "@tanstack/react-hotkeys";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import { DATA_GRID_HOTKEYS } from "~/components/data/grid/hotkey-registry";
import { isInPopover } from "~/components/data/grid/utils";

import { toast } from "~/ui/toast-helpers";

import { useAsRef } from "~/hooks/use-as-ref";
import { useLazyRef } from "~/hooks/use-lazy-ref";

const DEFAULT_MAX_HISTORY = 100;
const BATCH_TIMEOUT = 300;

interface HistoryEntry<TData> {
  count: number;
  redo: (currentData: TData[]) => TData[];
  timestamp: number;
  undo: (currentData: TData[]) => TData[];
  variant: "cells_update" | "rows_add" | "rows_delete";
}

export interface UndoRedoCellUpdate {
  columnId: string;
  newValue: unknown;
  previousValue: unknown;
  rowId: string;
}

interface StoreState<TData> {
  hasPendingChanges: boolean;
  redoStack: HistoryEntry<TData>[];
  undoStack: HistoryEntry<TData>[];
}

interface Store<TData> {
  clear: () => void;
  getState: () => StoreState<TData>;
  notify: () => void;
  push: (entry: HistoryEntry<TData>) => void;
  redo: () => HistoryEntry<TData> | null;
  setPendingChanges: (value: boolean) => void;
  subscribe: (callback: () => void) => () => void;
  undo: () => HistoryEntry<TData> | null;
}

function useStore<T>(
  store: Store<T>,
  selector: (state: StoreState<T>) => boolean
): boolean {
  const getSnapshot = useCallback(
    () => selector(store.getState()),
    [store, selector]
  );

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

function buildIndexById<TData>(
  data: TData[],
  getRowId: (row: TData) => string
): Map<string, number> {
  const map = new Map<string, number>();
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (row) {
      map.set(getRowId(row), i);
    }
  }
  return map;
}

function getPendingKey(rowId: string, columnId: string): string {
  return `${rowId}\0${columnId}`;
}

interface UseDataGridUndoRedoProps<TData> {
  data: TData[];
  enabled?: boolean;
  getRowId: (row: TData) => string;
  maxHistory?: number;
  onDataChange: (data: TData[]) => void;
}

interface UseDataGridUndoRedoReturn<TData> {
  canRedo: boolean;
  canUndo: boolean;
  onClear: () => void;
  onRedo: () => void;
  onUndo: () => void;
  trackCellsUpdate: (updates: UndoRedoCellUpdate[]) => void;
  trackRowsAdd: (rows: TData[]) => void;
  trackRowsDelete: (rows: TData[]) => void;
}

export function useDataGridUndoRedo<TData>({
  data,
  onDataChange,
  getRowId,
  maxHistory = DEFAULT_MAX_HISTORY,
  enabled = true,
}: UseDataGridUndoRedoProps<TData>): UseDataGridUndoRedoReturn<TData> {
  // React Compiler opt-out (Pattern 2): useSyncExternalStore store-identity
  // contract + interior-mutability via useAsRef / useLazyRef / pendingBatchRef
  // (4 useMemo/useCallback sites below are intentional)
  "use no memo";

  const propsRef = useAsRef({
    data,
    enabled,
    getRowId,
    maxHistory,
    onDataChange,
  });

  const listenersRef = useLazyRef(() => new Set<() => void>());

  const stateRef = useLazyRef<StoreState<TData>>(() => ({
    hasPendingChanges: false,
    redoStack: [],
    undoStack: [],
  }));

  const pendingBatchRef = useRef<{
    byKey: Map<string, UndoRedoCellUpdate>;
    timeoutId: ReturnType<typeof setTimeout> | null;
  }>({
    byKey: new Map(),
    timeoutId: null,
  });

  const pendingNotifyRef = useRef(false);

  const store = useMemo<Store<TData>>(
    () => ({
      clear: () => {
        stateRef.current = {
          hasPendingChanges: false,
          redoStack: [],
          undoStack: [],
        };
        store.notify();
      },
      getState: () => stateRef.current,
      notify: () => {
        for (const listener of listenersRef.current) {
          listener();
        }
      },
      push: (entry) => {
        const state = stateRef.current;
        const newUndoStack = [...state.undoStack, entry];

        if (newUndoStack.length > propsRef.current.maxHistory) {
          newUndoStack.shift();
        }

        stateRef.current = {
          hasPendingChanges: false,
          redoStack: [],
          undoStack: newUndoStack,
        };
        store.notify();
      },
      redo: () => {
        const state = stateRef.current;
        if (state.redoStack.length === 0) return null;

        const entry = state.redoStack.at(-1);
        if (!entry) return null;

        stateRef.current = {
          hasPendingChanges: false,
          redoStack: state.redoStack.slice(0, -1),
          undoStack: [...state.undoStack, entry],
        };
        store.notify();
        return entry;
      },
      setPendingChanges: (value) => {
        if (stateRef.current.hasPendingChanges === value) return;
        stateRef.current = {
          ...stateRef.current,
          hasPendingChanges: value,
        };

        if (!pendingNotifyRef.current) {
          pendingNotifyRef.current = true;
          queueMicrotask(() => {
            pendingNotifyRef.current = false;
            store.notify();
          });
        }
      },
      subscribe: (callback) => {
        listenersRef.current.add(callback);
        return () => listenersRef.current.delete(callback);
      },
      undo: () => {
        const state = stateRef.current;
        if (state.undoStack.length === 0) return null;

        const entry = state.undoStack.at(-1);
        if (!entry) return null;

        stateRef.current = {
          hasPendingChanges: false,
          redoStack: [...state.redoStack, entry],
          undoStack: state.undoStack.slice(0, -1),
        };
        store.notify();
        return entry;
      },
    }),
    [listenersRef, stateRef, propsRef]
  );

  const canUndo = useStore(
    store,
    (state) => state.undoStack.length > 0 || state.hasPendingChanges
  );
  const canRedo = useStore(store, (state) => state.redoStack.length > 0);

  const onCommit = useCallback(() => {
    const pending = pendingBatchRef.current;
    if (pending.byKey.size === 0) return;

    if (pending.timeoutId) {
      clearTimeout(pending.timeoutId);
      pending.timeoutId = null;
    }

    const updates = Array.from(pending.byKey.values());
    pending.byKey.clear();

    const { getRowId } = propsRef.current;

    const entry: HistoryEntry<TData> = {
      count: updates.length,
      redo: (currentData) => {
        const newData = [...currentData];
        const indexById = buildIndexById(newData, getRowId);

        for (const update of updates) {
          const index = indexById.get(update.rowId);
          if (index !== undefined) {
            const row = newData[index];
            if (row) {
              newData[index] = { ...row, [update.columnId]: update.newValue };
            }
          }
        }
        return newData;
      },
      timestamp: Date.now(),
      undo: (currentData) => {
        const newData = [...currentData];
        const indexById = buildIndexById(newData, getRowId);

        for (const update of updates) {
          const index = indexById.get(update.rowId);
          if (index !== undefined) {
            const row = newData[index];
            if (row) {
              newData[index] = {
                ...row,
                [update.columnId]: update.previousValue,
              };
            }
          }
        }
        return newData;
      },
      variant: "cells_update",
    };

    store.push(entry);
  }, [store, propsRef]);

  const onCommitRef = useAsRef(onCommit);

  const onUndo = useCallback(() => {
    if (!propsRef.current.enabled) return;

    onCommit();

    const entry = store.undo();
    if (!entry) {
      toast.info("No actions to undo");
      return;
    }

    const newData = entry.undo(propsRef.current.data);
    propsRef.current.onDataChange(newData);

    toast.success(
      `${entry.count} action${entry.count === 1 ? "" : "s"} undone`
    );
  }, [store, propsRef, onCommit]);

  const onRedo = useCallback(() => {
    if (!propsRef.current.enabled) return;

    onCommit();

    const entry = store.redo();
    if (!entry) {
      toast.info("No actions to redo");
      return;
    }

    const newData = entry.redo(propsRef.current.data);
    propsRef.current.onDataChange(newData);

    toast.success(
      `${entry.count} action${entry.count === 1 ? "" : "s"} redone`
    );
  }, [store, propsRef, onCommit]);

  const onClear = useCallback(() => {
    const pending = pendingBatchRef.current;
    if (pending.timeoutId) {
      clearTimeout(pending.timeoutId);
      pending.timeoutId = null;
    }
    pending.byKey.clear();

    store.clear();
  }, [store]);

  const trackCellsUpdate = useCallback(
    (updates: UndoRedoCellUpdate[]) => {
      if (!propsRef.current.enabled || updates.length === 0) return;

      const filteredUpdates = updates.filter(
        (u) => !Object.is(u.previousValue, u.newValue)
      );
      if (filteredUpdates.length === 0) return;

      const pending = pendingBatchRef.current;

      for (const update of filteredUpdates) {
        const key = getPendingKey(update.rowId, update.columnId);
        const existing = pending.byKey.get(key);

        if (existing) {
          pending.byKey.set(key, { ...existing, newValue: update.newValue });
        } else {
          pending.byKey.set(key, update);
        }
      }

      store.setPendingChanges(true);

      if (pending.timeoutId) {
        clearTimeout(pending.timeoutId);
      }
      pending.timeoutId = setTimeout(() => {
        onCommitRef.current();
      }, BATCH_TIMEOUT);
    },
    [store, propsRef, onCommitRef]
  );

  const trackRowsAdd = useCallback(
    (rows: TData[]) => {
      if (!propsRef.current.enabled || rows.length === 0) return;

      onCommit();

      const { getRowId, data: currentData } = propsRef.current;

      const indexById = buildIndexById(currentData, getRowId);

      const rowsWithPositions: Array<{ index: number; row: TData }> = [];
      for (const row of rows) {
        const rowId = getRowId(row);
        const currentIndex = indexById.get(rowId);
        rowsWithPositions.push({
          index: currentIndex ?? currentData.length,
          row: { ...row },
        });
      }
      rowsWithPositions.sort((a, b) => a.index - b.index);

      const rowIds = new Set(rows.map((row) => getRowId(row)));

      const entry: HistoryEntry<TData> = {
        count: rows.length,
        redo: (currentData) => {
          const newData = [...currentData];
          for (const { index, row } of rowsWithPositions) {
            const insertIndex = Math.min(index, newData.length);
            newData.splice(insertIndex, 0, { ...row });
          }
          return newData;
        },
        timestamp: Date.now(),
        undo: (currentData) =>
          currentData.filter((row) => !rowIds.has(getRowId(row))),
        variant: "rows_add",
      };

      store.push(entry);
    },
    [store, propsRef, onCommit]
  );

  const trackRowsDelete = useCallback(
    (rows: TData[]) => {
      if (!propsRef.current.enabled || rows.length === 0) return;

      onCommit();

      const { getRowId, data: currentData } = propsRef.current;

      const indexById = buildIndexById(currentData, getRowId);

      const rowsWithPositions: Array<{ index: number; row: TData }> = [];
      for (const row of rows) {
        const rowId = getRowId(row);
        const currentIndex = indexById.get(rowId);
        if (currentIndex !== undefined) {
          rowsWithPositions.push({
            index: currentIndex,
            row: { ...row },
          });
        }
      }

      rowsWithPositions.sort((a, b) => a.index - b.index);

      const rowIds = new Set(rows.map((row) => getRowId(row)));

      const entry: HistoryEntry<TData> = {
        count: rows.length,
        redo: (currentData) =>
          currentData.filter((row) => !rowIds.has(getRowId(row))),
        timestamp: Date.now(),
        undo: (currentData) => {
          const newData = [...currentData];
          for (const { index, row } of rowsWithPositions) {
            const insertIndex = Math.min(index, newData.length);
            newData.splice(insertIndex, 0, { ...row });
          }
          return newData;
        },
        variant: "rows_delete",
      };

      store.push(entry);
    },
    [store, propsRef, onCommit]
  );

  useEffect(() => {
    const pending = pendingBatchRef.current;
    return () => {
      if (pending.timeoutId) {
        clearTimeout(pending.timeoutId);
      }
      pendingNotifyRef.current = false;
    };
  }, []);

  const guard = useCallback((event: KeyboardEvent, callback: () => void) => {
    if (event.repeat) return;
    const active = document.activeElement;
    if (active && isInPopover(active)) return;
    callback();
  }, []);

  useHotkeys(
    [
      {
        callback: (event) => guard(event, onUndo),
        hotkey: DATA_GRID_HOTKEYS.undo,
      },
      {
        callback: (event) => guard(event, onRedo),
        hotkey: DATA_GRID_HOTKEYS.redo,
      },
      {
        callback: (event) => guard(event, onRedo),
        hotkey: DATA_GRID_HOTKEYS.redoAlt,
      },
    ],
    { enabled, ignoreInputs: true, preventDefault: true }
  );

  return useMemo(
    () => ({
      canRedo,
      canUndo,
      onClear,
      onRedo,
      onUndo,
      trackCellsUpdate,
      trackRowsAdd,
      trackRowsDelete,
    }),
    [
      canUndo,
      canRedo,
      onUndo,
      onRedo,
      onClear,
      trackCellsUpdate,
      trackRowsAdd,
      trackRowsDelete,
    ]
  );
}
