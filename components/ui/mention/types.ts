import type { CSSProperties, RefObject } from "react";

import type { Align, Side } from "~/ui/lib/ui-types";

import type { MentionTagVariants } from "./tag-variants";

export const ROOT_NAME = "Mention";
export const DATA_ITEM_ATTR = "data-mention-item";
export const MENTION_SPAN_ATTR = "data-mention";
export const MENTION_VALUE_ATTR = "data-value";

export const SEPARATORS_PATTERN = /[-_\s./\\|:;,]+/g;
export const UNWANTED_CHARS = /[^\p{L}\p{N}\s]/gu;

export type HighlightingDirection = "next" | "prev" | "first" | "last";

export interface ItemData {
  disabled: boolean;
  domId: string;
  label: string;
  ref: RefObject<HTMLElement | null>;
  value: string;
}

/** Imperative handle exposed via `apiRef` for programmatic control. */
export interface MentionApi {
  add: (value: string) => void;
  clear: () => void;
  close: () => void;
  focus: () => void;
  getInputValue: () => string;
  getValue: () => string[];
  open: () => void;
}

export interface StoreState {
  filter: string;
  highlightedValue: string | null;
  isComposing: boolean;
  /**
   * Bumped when items mount/unmount so filter subscribers re-read visibility.
   */
  itemsVersion: number;
  open: boolean;
  /**
   * Live DOM Range from the trigger char to the caret. Anchors the popover
   * (via `getBoundingClientRect`) and tells insertion where to splice.
   */
  triggerRange: Range | null;
}

export interface Store {
  getState: () => StoreState;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
}

export interface ConfigContextValue {
  collectionRef: RefObject<HTMLElement | null>;
  contentId: string;
  disabled: boolean;
  editorRef: RefObject<HTMLDivElement | null>;
  exactMatch: boolean;
  getEnabledItems: () => ItemData[];
  hasLabel: boolean;
  inputId: string;
  isItemVisible: (value: string) => boolean;
  itemsRef: RefObject<Map<string, ItemData>>;
  labelId: string;
  listRef: RefObject<HTMLElement | null>;
  loop: boolean;
  modal: boolean;
  name: string | undefined;
  onFilter?: (options: string[], term: string) => string[];
  onHighlightMove: (direction: HighlightingDirection) => void;
  onItemRegister: (item: ItemData) => () => void;
  onItemsFilter: () => void;
  /**
   * Insert a mention at the current `triggerRange` (or at the caret, for
   * `apiRef.add()`). Replaces the filter text.
   */
  onMentionInsert: (value: string) => void;
  onOpenChange: (open: boolean) => void;
  onValueChange: (next: string[] | ((prev: string[]) => string[])) => void;
  readOnly: boolean;
  required: boolean;
  setHasLabel: (mounted: boolean) => void;
  tagSize: MentionTagVariants["size"];
  tagVariant: MentionTagVariants["variant"];
  trigger: string;
}

export interface MentionItemContextValue {
  disabled: boolean;
  domId: string;
  label: string;
  value: string;
}

export interface MentionContentContextValue {
  align: Align;
  arrowRef: RefObject<HTMLElement | null>;
  arrowStyles: CSSProperties;
  arrowUncentered: boolean;
  forceMount: boolean;
  side: Side;
}

export interface EditorApi {
  addAtCaret: (value: string) => void;
  clear: () => void;
  getInputValue: () => string;
  getValue: () => string[];
}

export interface EditorApiContextValue {
  defaultSeedValues: readonly string[];
  defaultTemplate: string;
  editorApiRef: RefObject<EditorApi | null>;
  mentionInsertRef: RefObject<((value: string) => void) | null>;
}
