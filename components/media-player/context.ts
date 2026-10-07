"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

import { ROOT_NAME } from "./constants";
import type { MediaPlayerContextValue, Store, StoreState } from "./types";

export const StoreContext = createContext<Store | null>(null);

export function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export function useMediaPlayerStore<T>(selector: (state: StoreState) => T): T {
  const store = useStoreContext("useMediaPlayerStore");

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

export const MediaPlayerContext = createContext<MediaPlayerContextValue | null>(
  null
);

export function useMediaPlayerContext(consumerName: string) {
  const context = useContext(MediaPlayerContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}
