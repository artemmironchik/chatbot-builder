import type { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  createContext,
  type RefObject,
  useContext,
} from "react";

import type { Orientation } from "~/ui/lib/ui-types";

export const ROOT_NAME = "Stepper";
export const LIST_NAME = "StepperList";
export const ITEM_NAME = "StepperItem";
export const TRIGGER_NAME = "StepperTrigger";
export const INDICATOR_NAME = "StepperIndicator";
export const SEPARATOR_NAME = "StepperSeparator";
export const TITLE_NAME = "StepperTitle";
export const DESCRIPTION_NAME = "StepperDescription";
export const CONTENT_NAME = "StepperContent";
export const PREV_NAME = "StepperPrev";
export const NEXT_NAME = "StepperNext";

export type NavigationDirection = "next" | "prev";
export type ActivationMode = "automatic" | "manual";
export type DataState = "inactive" | "active" | "completed";

export interface DivProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}
export interface ButtonProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {}

export type ListElement = HTMLDivElement;
export type TriggerElement = HTMLButtonElement;

export interface StepState {
  completed: boolean;
  disabled: boolean;
  value: string;
}

export interface StoreState {
  indexMap: Map<string, number>;
  steps: Map<string, StepState>;
  value: string;
}

export interface Store {
  addStep: (value: string, completed: boolean, disabled: boolean) => void;
  getState: () => StoreState;
  hasValidation: () => boolean;
  notify: () => void;
  removeStep: (value: string) => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  setStateWithValidation: (
    value: string,
    direction: NavigationDirection
  ) => Promise<boolean>;
  setStep: (value: string, completed: boolean, disabled: boolean) => void;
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

export interface ItemData {
  active: boolean;
  disabled: boolean;
  id: string;
  ref: RefObject<TriggerElement | null>;
  value: string;
}

export interface StepperContextValue {
  activationMode: ActivationMode;
  disabled: boolean;
  loop: boolean;
  nonInteractive: boolean;
  orientation: Orientation;
  rootId: string;
}

export const StepperContext = createContext<StepperContextValue | null>(null);

export function useStepperContext(consumerName: string) {
  const context = useContext(StepperContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface FocusContextValue {
  getItems: () => ItemData[];
  onFocusableItemAdd: () => void;
  onFocusableItemRemove: () => void;
  onItemFocus: (tabStopId: string) => void;
  onItemRegister: (item: ItemData) => void;
  onItemShiftTab: () => void;
  onItemUnregister: (id: string) => void;
  tabStopId: string | null;
}

export const FocusContext = createContext<FocusContextValue | null>(null);

export function useFocusContext(consumerName: string) {
  const context = useContext(FocusContext);
  if (!context) {
    throw new Error(
      `\`${consumerName}\` must be used within \`FocusProvider\``
    );
  }
  return context;
}

export interface StepperItemContextValue {
  stepState: StepState | undefined;
  value: string;
}

export const StepperItemContext = createContext<StepperItemContextValue | null>(
  null
);

export function useStepperItemContext(consumerName: string) {
  const context = useContext(StepperItemContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ITEM_NAME}\``);
  }
  return context;
}
