"use client";

import type { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { createContext, useContext, useSyncExternalStore } from "react";

import type {
  ColorFormat,
  ColorValue,
  HSVColorValue,
} from "~/ui/color-picker/utils";

export const ROOT_NAME = "ColorPicker";

export type PopoverChangeEventDetails =
  PopoverPrimitive.Root.ChangeEventDetails;

/**
 * @see https://gist.github.com/bkrmendy/f4582173f50fab209ddfef1377ab31e3
 */
export interface EyeDropper {
  open: (options?: { signal?: AbortSignal }) => Promise<{ sRGBHex: string }>;
}

declare global {
  interface Window {
    EyeDropper?: {
      new (): EyeDropper;
    };
  }
}

export interface StoreState {
  color: ColorValue;
  format: ColorFormat;
  hsv: HSVColorValue;
  open: boolean;
}

export interface Store {
  getState: () => StoreState;
  notify: () => void;
  setColor: (value: ColorValue) => void;
  setFormat: (value: ColorFormat) => void;
  setHsv: (value: HSVColorValue) => void;
  setOpen: (value: boolean, eventDetails?: PopoverChangeEventDetails) => void;
  subscribe: (cb: () => void) => () => void;
}

export const StoreContext = createContext<Store | null>(null);

export function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export function useColorPicker<U>(selector: (state: StoreState) => U): U {
  const store = useStoreContext("useColorPicker");

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

export interface ColorPickerContextValue {
  disabled?: boolean;
  inline?: boolean;
  readOnly?: boolean;
  required?: boolean;
}

export const ColorPickerContext = createContext<ColorPickerContextValue | null>(
  null
);

export function useColorPickerContext(consumerName: string) {
  const context = useContext(ColorPickerContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}
