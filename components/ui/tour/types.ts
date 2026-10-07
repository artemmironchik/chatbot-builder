import type { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, RefObject } from "react";

import type { Align, Side } from "~/ui/lib/ui-types";

export interface ScrollOffset {
  bottom?: number;
  left?: number;
  right?: number;
  top?: number;
}

export type Boundary = Element | null;

export interface DivProps
  extends Omit<ComponentProps<"div">, "children">,
    useRender.ComponentProps<"div"> {}

export type StepElement = HTMLDivElement;
export type CloseElement = HTMLButtonElement;
export type PrevElement = HTMLButtonElement;
export type NextElement = HTMLButtonElement;
export type SkipElement = HTMLButtonElement;
export type FooterElement = HTMLDivElement;

export interface StepData {
  align?: Align;
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Boundary | Boundary[];
  collisionPadding?: number | Partial<Record<Side, number>>;
  hideWhenDetached?: boolean;
  onStepEnter?: () => void;
  onStepLeave?: () => void;
  required?: boolean;
  side?: Side;
  sideOffset?: number;
  sticky?: "partial" | "always";
  target: string | RefObject<HTMLElement> | HTMLElement;
}

export interface StoreState {
  maskPath: string;
  open: boolean;
  spotlightRect: { x: number; y: number; width: number; height: number } | null;
  steps: StepData[];
  value: number;
}

export interface Store {
  addStep: (stepData: StepData) => { id: string; index: number };
  getState: () => StoreState;
  notify: () => void;
  removeStep: (id: string) => void;
  setState: <K extends keyof StoreState>(
    key: K,
    value: StoreState[K],
    opts?: unknown
  ) => void;
  subscribe: (callback: () => void) => () => void;
}

export type PointerDownOutsideEvent = CustomEvent<{
  originalEvent: PointerEvent;
}>;
export type InteractOutsideEvent = CustomEvent<{
  originalEvent: PointerEvent | FocusEvent;
}>;
export type OpenAutoFocusEvent = CustomEvent<Record<string, never>>;
export type CloseAutoFocusEvent = CustomEvent<Record<string, never>>;

export interface TourContextValue {
  alignOffset: number;
  dismissible: boolean;
  modal: boolean;
  onCloseAutoFocus?: (event: CloseAutoFocusEvent) => void;
  onInteractOutside?: (event: InteractOutsideEvent) => void;
  onOpenAutoFocus?: (event: OpenAutoFocusEvent) => void;
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  sideOffset: number;
  spotlightPadding: number;
  stepFooter?: ReactElement;
}

export interface StepContextValue {
  arrowX?: number;
  arrowY?: number;
  onArrowChange: (arrow: HTMLSpanElement | null) => void;
  onFooterChange: (footer: FooterElement | null) => void;
  placedAlign: Align;
  placedSide: Side;
  shouldHideArrow: boolean;
}

export interface PortalContextValue {
  onPortalChange: (node: HTMLElement | null) => void;
  portal: HTMLElement | null;
}
