import { createContext, useContext, useSyncExternalStore } from "react";

import { ROOT_NAME, STEP_NAME } from "./constants";
import type {
  PortalContextValue,
  StepContextValue,
  Store,
  StoreState,
  TourContextValue,
} from "./types";

export const StoreContext = createContext<Store | null>(null);

export function useStore<T>(
  selector: (state: StoreState) => T,
  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(`\`useStore\` must be used within \`${ROOT_NAME}\``);
  }

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

export function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export const TourContext = createContext<TourContextValue | null>(null);

export function useTourContext(consumerName: string) {
  const context = useContext(TourContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export const StepContext = createContext<StepContextValue | null>(null);

export function useStepContext(consumerName: string) {
  const context = useContext(StepContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${STEP_NAME}\``);
  }
  return context;
}

export const DefaultFooterContext = createContext(false);

export const PortalContext = createContext<PortalContextValue | null>(null);

export function usePortalContext(consumerName: string) {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}
