import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from "react";

import type { Orientation } from "~/ui/lib/ui-types";

import type { DataState, StepState, TriggerElement } from "./types";

export const ENTRY_FOCUS = "stepperFocusGroup.onEntryFocus";
export const EVENT_OPTIONS = { bubbles: false, cancelable: true };
export const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

export function getId(
  id: string,
  variant: "trigger" | "content" | "title" | "description",
  value: string
) {
  return `${id}-${variant}-${value}`;
}

export type FocusIntent = "first" | "last" | "prev" | "next";

const MAP_KEY_TO_FOCUS_INTENT: Record<string, FocusIntent> = {
  ArrowDown: "next",
  ArrowLeft: "prev",
  ArrowRight: "next",
  ArrowUp: "prev",
  End: "last",
  Home: "first",
  PageDown: "last",
  PageUp: "first",
};

export function getFocusIntent(
  event: ReactKeyboardEvent<TriggerElement>,
  orientation?: Orientation
) {
  const key = event.key;
  if (orientation === "horizontal" && ["ArrowUp", "ArrowDown"].includes(key))
    return;
  if (orientation === "vertical" && ["ArrowLeft", "ArrowRight"].includes(key))
    return;
  return MAP_KEY_TO_FOCUS_INTENT[key];
}

export function focusFirst(
  candidates: RefObject<TriggerElement | null>[],
  preventScroll = false
) {
  const PREVIOUSLY_FOCUSED_ELEMENT = document.activeElement;
  for (const candidateRef of candidates) {
    const candidate = candidateRef.current;
    if (!candidate) continue;
    if (candidate === PREVIOUSLY_FOCUSED_ELEMENT) return;
    candidate.focus({ preventScroll });
    if (document.activeElement !== PREVIOUSLY_FOCUSED_ELEMENT) return;
  }
}

export function wrapArray<T>(array: T[], startIndex: number) {
  return array.map<T>(
    (_, index) => array[(startIndex + index) % array.length] as T
  );
}

export function getDataState(
  value: string | undefined,
  itemValue: string,
  stepState: StepState | undefined,
  indexMap: Map<string, number>,
  variant: "item" | "separator" = "item"
): DataState {
  const currentIndex = indexMap.get(itemValue) ?? -1;

  if (stepState?.completed) return "completed";

  if (value === itemValue) {
    return variant === "separator" ? "inactive" : "active";
  }

  if (value) {
    const activeIndex = indexMap.get(value) ?? -1;

    if (activeIndex > currentIndex) return "completed";
  }

  return "inactive";
}
