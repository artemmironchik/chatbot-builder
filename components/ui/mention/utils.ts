import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";

import type { Align, Side } from "~/ui/lib/ui-types";

import { useCallbackRef } from "~/hooks/use-callback-ref";

import {
  type ConfigContextValue,
  type ItemData,
  MENTION_SPAN_ATTR,
  SEPARATORS_PATTERN,
  UNWANTED_CHARS,
} from "./types";

// ---------------------------------------------------------------------------
// Inlined upstream helpers (MIT — @diceui/shared)
// ---------------------------------------------------------------------------

interface UseControllableStateParams<T> {
  defaultProp?: T | undefined;
  onChange?: (state: T) => void;
  prop?: T | undefined;
}

type SetStateFn<T> = (prevState?: T) => T;

export function useControllableState<T>({
  prop,
  defaultProp,
  onChange = () => {},
}: UseControllableStateParams<T>) {
  const [uncontrolledProp, setUncontrolledProp] = useUncontrolledState({
    defaultProp,
    onChange,
  });
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolledProp;
  const handleChange = useCallbackRef(onChange);

  const setValue: Dispatch<SetStateAction<T | undefined>> = (nextValue) => {
    if (isControlled) {
      const setter = nextValue as SetStateFn<T>;
      const nv = typeof nextValue === "function" ? setter(prop) : nextValue;
      if (nv !== prop) handleChange(nv as T);
    } else {
      setUncontrolledProp(nextValue);
    }
  };

  return [value, setValue] as const;
}

function useUncontrolledState<T>({
  defaultProp,
  onChange,
}: Omit<UseControllableStateParams<T>, "prop">) {
  const uncontrolledState = useState<T | undefined>(defaultProp);
  const [value] = uncontrolledState;
  const prevValueRef = useRef(value);
  const handleChange = useCallbackRef(onChange);

  useEffect(() => {
    if (prevValueRef.current !== value) {
      handleChange(value as T);
      prevValueRef.current = value;
    }
  }, [value, handleChange]);

  return uncontrolledState;
}

// ---------------------------------------------------------------------------
// Default filter — preserves upstream `gapMatch` normalization verbatim.
// ---------------------------------------------------------------------------

export function normalizeWithGaps(str: string) {
  if (!str) return "";
  if (typeof str !== "string") return "";
  let normalized: string;
  try {
    normalized = str
      .toLowerCase()
      .normalize("NFC")
      .replace(UNWANTED_CHARS, " ")
      .replace(SEPARATORS_PATTERN, " ")
      .trim()
      .replace(/\s+/g, "");
  } catch {
    normalized = str
      .toLowerCase()
      .normalize("NFC")
      .replace(/[^a-z0-9\s]/g, " ")
      .trim()
      .replace(/\s+/g, "");
  }
  if (normalized === "" && str.length > 0) return " ";
  return normalized;
}

export function defaultContains(value: string, search: string) {
  if (!search) return true;
  return normalizeWithGaps(value).includes(normalizeWithGaps(search));
}

export function defaultFuzzy(value: string, search: string) {
  if (!search) return true;
  if (!value) return false;
  const normalizedValue = normalizeWithGaps(value);
  const normalizedSearch = normalizeWithGaps(search);
  let patternIdx = 0;
  let stringIdx = 0;
  while (
    stringIdx < normalizedValue.length &&
    patternIdx < normalizedSearch.length
  ) {
    if (normalizedValue[stringIdx] === normalizedSearch[patternIdx]) {
      patternIdx++;
    }
    stringIdx++;
  }
  return patternIdx === normalizedSearch.length;
}

/**
 * Return the mention span immediately adjacent to the caret on the given
 * side, or `null` if no mention sits directly at that edge. Used by the
 * Backspace/Delete keydown handler to simulate atomic-span deletion in an
 * otherwise fully-editable contenteditable (Pattern 1).
 */
export function getAdjacentMentionSpan(
  range: Range,
  side: "before" | "after"
): HTMLElement | null {
  const { startContainer, startOffset } = range;
  let neighbour: Node | null = null;
  if (startContainer.nodeType === Node.TEXT_NODE) {
    const text = startContainer.textContent ?? "";
    if (side === "before") {
      if (startOffset > 0) return null;
      neighbour = startContainer.previousSibling;
    } else {
      if (startOffset < text.length) return null;
      neighbour = startContainer.nextSibling;
    }
  } else {
    const children = startContainer.childNodes;
    neighbour =
      side === "before"
        ? (children[startOffset - 1] ?? null)
        : (children[startOffset] ?? null);
  }
  if (
    neighbour instanceof HTMLElement &&
    neighbour.hasAttribute(MENTION_SPAN_ATTR)
  ) {
    return neighbour;
  }
  return null;
}

export function getDataState(open: boolean) {
  return open ? "open" : "closed";
}

export function getItemVisibility(
  cfg: ConfigContextValue,
  value: string,
  filter: string,
  itemsVersion: number
): boolean {
  if (filter === "" && itemsVersion >= 0) return true;
  return cfg.isItemVisible(value);
}

export function getItemsInDomOrder(
  itemsMap: Map<string, ItemData> | null
): ItemData[] {
  if (!itemsMap) return [];
  const items = Array.from(itemsMap.values());
  if (items.length === 0) return [];
  return items.sort((a, b) => {
    const aNode = a.ref.current;
    const bNode = b.ref.current;
    if (!(aNode && bNode)) return 0;
    const pos = aNode.compareDocumentPosition(bNode);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });
}

export function runAfterAnimations(
  element: HTMLElement | null,
  fn: () => void,
  signal?: AbortSignal
) {
  if (!element || typeof element.getAnimations !== "function") {
    fn();
    return;
  }
  const anims = element.getAnimations();
  if (anims.length === 0) {
    fn();
    return;
  }
  Promise.allSettled(anims.map((a) => a.finished)).then(() => {
    if (!signal?.aborted) fn();
  });
}

export function toPlacement(side: Side, align: Align): string {
  if (align === "center") return side;
  return `${side}-${align}`;
}

export function fromPlacement(placement: string): { side: Side; align: Align } {
  const [side, align] = placement.split("-") as [Side, Align | undefined];
  return { align: align ?? "center", side };
}
