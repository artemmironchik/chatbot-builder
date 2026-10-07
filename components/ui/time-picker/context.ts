import type { RefObject } from "react";
import { createContext, useContext, useSyncExternalStore } from "react";

import {
  type ColumnData,
  type ColumnItemElement,
  INPUT_GROUP_NAME,
  type InputElement,
  type InputGroupElement,
  ROOT_NAME,
  type Segment,
  type TriggerElement,
} from "./utils";

export interface StoreState {
  open: boolean;
  openedViaFocus: boolean;
  value: string;
}

export interface Store {
  getState: () => StoreState;
  notify: () => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
}

export const StoreContext = createContext<Store | null>(null);

export function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export function useTimePicker<T>(
  selector: (state: StoreState) => T,

  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(`\`useTimePicker\` must be used within \`${ROOT_NAME}\``);
  }

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

export interface TimePickerContextValue {
  disabled: boolean;
  hourStep: number;
  id: string;
  inputGroupClickAction: "focus" | "open";
  inputGroupId: string;
  inputGroupRef: RefObject<InputGroupElement | null>;
  invalid: boolean;
  is12Hour: boolean;
  labelId: string;
  max?: string;
  min?: string;
  minuteStep: number;
  onInputGroupChange: (inputGroup: InputGroupElement | null) => void;
  openOnFocus: boolean;
  readOnly: boolean;
  required: boolean;
  secondStep: number;
  segmentPlaceholder: {
    hour: string;
    minute: string;
    second: string;
    period: string;
  };
  showSeconds: boolean;
  triggerId: string;
  triggerRef: RefObject<TriggerElement | null>;
}

export const TimePickerContext = createContext<TimePickerContextValue | null>(
  null
);

export function useTimePickerContext(consumerName: string) {
  const context = useContext(TimePickerContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface TimePickerInputGroupContextValue {
  getNextInput: (
    currentSegment: Segment
  ) => RefObject<InputElement | null> | null;
  onInputRegister: (
    segment: Segment,
    ref: RefObject<InputElement | null>
  ) => void;
  onInputUnregister: (segment: Segment) => void;
}

export const TimePickerInputGroupContext =
  createContext<TimePickerInputGroupContextValue | null>(null);

export function useTimePickerInputGroupContext(consumerName: string) {
  const context = useContext(TimePickerInputGroupContext);
  if (!context) {
    throw new Error(
      `\`${consumerName}\` must be used within \`${INPUT_GROUP_NAME}\``
    );
  }
  return context;
}

export interface TimePickerGroupContextValue {
  getColumns: () => ColumnData[];
  onColumnRegister: (column: ColumnData) => void;
  onColumnUnregister: (id: string) => void;
}

export const TimePickerGroupContext =
  createContext<TimePickerGroupContextValue | null>(null);

export function useTimePickerGroupContext(consumerName: string) {
  const context = useContext(TimePickerGroupContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface TimePickerColumnContextValue {
  getItems: () => {
    ref: RefObject<ColumnItemElement | null>;
    selected: boolean;
    value: number | string;
  }[];
  onItemRegister: (
    value: number | string,
    ref: RefObject<ColumnItemElement | null>,
    selected: boolean
  ) => void;
  onItemUnregister: (value: number | string) => void;
}

export const TimePickerColumnContext =
  createContext<TimePickerColumnContextValue | null>(null);

export function useTimePickerColumnContext(consumerName: string) {
  const context = useContext(TimePickerColumnContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within a column`);
  }
  return context;
}
