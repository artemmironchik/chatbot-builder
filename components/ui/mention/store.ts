import { createContext, useContext, useSyncExternalStore } from "react";

import { ROOT_NAME, type Store, type StoreState } from "./types";

// ---------------------------------------------------------------------------
// Store — volatile state. Consumers subscribe to slices via `useStore(sel)`.
// ---------------------------------------------------------------------------

export function createStore(initial: StoreState): Store {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    setState: (key, value) => {
      if (state[key] === value) return;
      state = { ...state, [key]: value };
      for (const cb of listeners) cb();
    },
    subscribe: (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}

export const StoreContext = createContext<Store | null>(null);

export function useStore<T>(selector: (state: StoreState) => T): T {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error(`\`useStore\` must be used within \`${ROOT_NAME}\``);
  }
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

export function useStoreInstance(consumer: string): Store {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error(`\`${consumer}\` must be used within \`${ROOT_NAME}\``);
  }
  return store;
}
