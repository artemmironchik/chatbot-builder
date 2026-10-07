"use client";

/**
 * Mention — contenteditable architecture.
 *
 * Breaking changes from the previous overlay version:
 * - `MentionInput` is a `<div contenteditable>` (not a polymorphic `<input>` /
 *   `<textarea>`). The `render` prop is removed; consumers style via
 *   `className`.
 * - `multiline` stays a boolean; it toggles `aria-multiline` + Enter handling.
 * - `defaultInputValue` is replaced by `defaultTemplate` — same string, parsed
 *   once at mount against `defaultValue` to seed real mention DOM nodes.
 * - `MentionHighlighter` export is removed; mentions ARE real DOM now
 *   (`<span data-mention>` containing the trigger+label as plain text,
 *   styled inline via `mentionTagVariants`). No Badge pill, no
 *   `contenteditable="false"` — the span participates in the normal text
 *   flow so native `::selection` renders identically to surrounding text.
 *   Atomicity (whole-span Backspace/Delete at edges) is enforced in the
 *   keydown handler.
 * - `apiRef.getInputValue()` returns `editorRef.textContent` (with mention
 *   labels inlined); `apiRef.getValue()` reads `[data-mention]` values in DOM
 *   order. `apiRef.clear()` wipes the editor via `textContent = ""`.
 *
 * Security: all label text flows through `document.createTextNode` or React
 * JSX children — never `innerHTML`. Consumer-supplied labels cannot execute as
 * markup.
 */

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  FloatingFocusManager,
  useFloatingRootContext,
} from "@floating-ui/react";
import {
  arrow,
  autoUpdate,
  flip,
  hide,
  limitShift,
  offset,
  shift,
  size,
  useFloating,
  type VirtualElement,
} from "@floating-ui/react-dom";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type ClipboardEvent as ReactClipboardEvent,
  type ReactElement,
  type FocusEvent as ReactFocusEvent,
  type InputEvent as ReactInputEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type Ref,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as ReactDOM from "react-dom";

import {
  inputShellBase,
  inputShellHeight,
  inputShellState,
} from "~/ui/config/input-shell";
import { popoverPopup } from "~/ui/config/popover";
import { inputInnerClass } from "~/ui/input";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Align, Side } from "~/ui/lib/ui-types";
import { textareaInnerClass } from "~/ui/textarea";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useCallbackRef } from "~/hooks/use-callback-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

import { useDismiss, useScrollLock } from "./hooks";
import { createStore, StoreContext, useStore, useStoreInstance } from "./store";
import { type MentionTagVariants, mentionTagVariants } from "./tag-variants";
import {
  type ConfigContextValue,
  DATA_ITEM_ATTR,
  type EditorApi,
  type EditorApiContextValue,
  type HighlightingDirection,
  type ItemData,
  MENTION_SPAN_ATTR,
  MENTION_VALUE_ATTR,
  type MentionApi,
  type MentionContentContextValue,
  type MentionItemContextValue,
  ROOT_NAME,
} from "./types";
import {
  defaultContains,
  defaultFuzzy,
  fromPlacement,
  getAdjacentMentionSpan,
  getDataState,
  getItemsInDomOrder,
  getItemVisibility,
  normalizeWithGaps,
  runAfterAnimations,
  toPlacement,
  useControllableState,
} from "./utils";

export type { MentionTagVariants } from "./tag-variants";
export { mentionTagVariants } from "./tag-variants";
export type { MentionApi } from "./types";

// ---------------------------------------------------------------------------
// Config — stable refs, ids, handlers.
// ---------------------------------------------------------------------------

const ConfigContext = createContext<ConfigContextValue | null>(null);

function useConfig(consumer: string): ConfigContextValue {
  const ctx = useContext(ConfigContext);
  if (!ctx) {
    throw new Error(`\`${consumer}\` must be used within \`${ROOT_NAME}\``);
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Item context — identity only.
// ---------------------------------------------------------------------------

const MentionItemContext = createContext<MentionItemContextValue | null>(null);

// ---------------------------------------------------------------------------
// Content context — arrow wiring + side/align data attrs.
// ---------------------------------------------------------------------------

const MentionContentContext = createContext<MentionContentContextValue | null>(
  null
);

function useContentContext(consumer: string): MentionContentContextValue {
  const ctx = useContext(MentionContentContext);
  if (!ctx) {
    throw new Error(`\`${consumer}\` must be used within \`MentionContent\``);
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Mention (Root)
// ---------------------------------------------------------------------------

export interface MentionProps
  extends Omit<ComponentProps<"div">, "value" | "defaultValue" | "children"> {
  /** Imperative handle for programmatic access. */
  apiRef?: Ref<MentionApi>;
  /** Children, or a render function receiving volatile context slices. */
  children?:
    | ReactNode
    | ((context: { value: string[]; open: boolean }) => ReactNode);
  /** Default open state (uncontrolled). */
  defaultOpen?: boolean;
  /**
   * Plain-text template used only on mount to seed the editor. Occurrences of
   * `trigger + value` (for each `value` in `defaultValue`) become mention
   * badges; the rest renders as plain text.
   */
  defaultTemplate?: string;
  /** Initial mention values when uncontrolled. */
  defaultValue?: string[];
  /** @default false */
  disabled?: boolean;
  /** @default false */
  exactMatch?: boolean;
  /** @default false */
  loop?: boolean;
  /** @default false */
  modal?: boolean;
  /** Form field name (hidden input serializes `value.join(',')`). */
  name?: string;
  /** Custom filter; overrides default `exactMatch`/fuzzy. */
  onFilter?: (options: string[], term: string) => string[];
  /** Fired when the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Fired when the mention value array changes. */
  onValueChange?: (value: string[]) => void;
  /** Controlled open state. */
  open?: boolean;
  /** @default false */
  readonly?: boolean;
  render?: useRender.RenderProp<ComponentProps<"div">>;
  /** @default false */
  required?: boolean;
  /**
   * Size of the inline mention tag. Scales font-size only; vertical geometry
   * follows surrounding line-height so selection stays flush with text.
   * @default "default"
   */
  tagSize?: MentionTagVariants["size"];
  /**
   * Visual variant of the inline mention tag.
   * @default "default"
   */
  tagVariant?: MentionTagVariants["variant"];
  /**
   * Character that activates the mention menu.
   * @default "@"
   */
  trigger?: string;
  /** Controlled mention values (insertion order). */
  value?: string[];
}

export function Mention(props: MentionProps) {
  const {
    apiRef,
    children,
    className,
    defaultOpen = false,
    defaultTemplate = "",
    defaultValue,
    disabled = false,
    exactMatch = false,
    loop = false,
    modal = false,
    name,
    onFilter,
    onOpenChange: onOpenChangeProp,
    onValueChange,
    open: openProp,
    readonly = false,
    ref,
    render,
    required = false,
    tagSize = "default",
    tagVariant = "default",
    trigger: triggerProp = "@",
    value: valueProp,
    ...rootProps
  } = props;

  const autoInputId = useId();
  const autoLabelId = useId();
  const autoContentId = useId();

  const [hasLabel, setHasLabel] = useState(false);

  const collectionRef = useRef<HTMLElement | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLElement | null>(null);
  const itemsRef = useLazyRef<Map<string, ItemData>>(() => new Map());
  const composedRef = useComposedRefs(ref, collectionRef as Ref<HTMLElement>);

  const [controlledValue, setControlledValue] = useControllableState<string[]>({
    defaultProp: defaultValue,
    onChange: onValueChange,
    prop: valueProp,
  });
  const [controlledOpen, setControlledOpen] = useControllableState<boolean>({
    defaultProp: defaultOpen,
    onChange: onOpenChangeProp,
    prop: openProp,
  });

  const store = useLazyRef(() =>
    createStore({
      filter: "",
      highlightedValue: null,
      isComposing: false,
      itemsVersion: 0,
      open: controlledOpen ?? false,
      triggerRange: null,
    })
  ).current;

  useIsomorphicLayoutEffect(() => {
    if (
      controlledOpen !== undefined &&
      store.getState().open !== controlledOpen
    ) {
      store.setState("open", controlledOpen);
    }
  }, [controlledOpen, store]);

  const propsRef = useAsRef({
    disabled,
    exactMatch,
    loop,
    modal,
    onFilter,
    readonly,
    trigger: triggerProp,
  });

  const isItemVisible = (val: string) => {
    const { filter } = store.getState();
    if (!filter) return true;
    const p = propsRef.current;
    const item = itemsRef.current?.get(val);
    const searchText = item?.label ?? val;
    if (p.onFilter) return p.onFilter([searchText], filter).length > 0;
    if (p.exactMatch) return defaultContains(searchText, filter);
    return defaultFuzzy(searchText, filter);
  };

  const onItemsFilter = () => {
    const items = Array.from(itemsRef.current?.values() ?? []).filter(
      (i) => !i.disabled
    );
    const anyVisible = items.some((i) => isItemVisible(i.value));
    const state = store.getState();
    // Only close when items are actually registered — before MentionContent
    // first mounts, the items map is empty and this gate would otherwise
    // close the popover right as it's bootstrapping.
    if (state.open && state.filter && items.length > 0 && !anyVisible) {
      store.setState("open", false);
      store.setState("highlightedValue", null);
      store.setState("triggerRange", null);
      onOpenChangeProp?.(false);
    }
    store.setState("itemsVersion", state.itemsVersion + 1);
  };

  const getEnabledItems = () =>
    getItemsInDomOrder(itemsRef.current).filter((i) => !i.disabled);

  const onItemRegister = (item: ItemData) => {
    const map = itemsRef.current;
    if (!map) return () => {};
    map.set(item.value, item);
    store.setState("itemsVersion", store.getState().itemsVersion + 1);
    // Cold-open race: when MentionContent mounts from closed state,
    // onOpenChange's rAF runs before any items have registered. As items
    // register here, promote the first enabled + visible one to
    // highlighted so Enter/Tab picks it immediately — no ArrowDown
    // required.
    const state = store.getState();
    if (state.open && !state.highlightedValue) {
      const firstVisible = getItemsInDomOrder(map).find(
        (i) => !i.disabled && isItemVisible(i.value)
      );
      if (firstVisible) {
        store.setState("highlightedValue", firstVisible.value);
      }
    }
    return () => {
      map.delete(item.value);
      store.setState("itemsVersion", store.getState().itemsVersion + 1);
    };
  };

  const setValue = (next: string[] | ((prev: string[]) => string[])) => {
    setControlledValue((prev) => {
      const resolved = typeof next === "function" ? next(prev ?? []) : next;
      return resolved;
    });
  };

  const onOpenChange = (next: boolean) => {
    const state = store.getState();
    // Gate only when items have actually registered. When MentionContent
    // hasn't mounted yet, the items map is empty — don't refuse to open on
    // that basis, or the popover can never bootstrap.
    if (next && state.filter && (itemsRef.current?.size ?? 0) > 0) {
      const items = Array.from(itemsRef.current?.values() ?? []).filter(
        (i) => !i.disabled
      );
      const anyVisible = items.some((i) => isItemVisible(i.value));
      if (!anyVisible) return;
    }
    if (openProp === undefined) store.setState("open", next);
    setControlledOpen(next);
    if (next) {
      requestAnimationFrame(() => {
        const items = getEnabledItems().filter((i) => isItemVisible(i.value));
        store.setState("highlightedValue", items[0]?.value ?? null);
      });
    } else {
      store.setState("highlightedValue", null);
      store.setState("triggerRange", null);
    }
  };

  const onHighlightMove = (direction: HighlightingDirection) => {
    const items = getEnabledItems().filter((i) => isItemVisible(i.value));
    if (items.length === 0) return;
    const current = store.getState().highlightedValue;
    const currentIdx = current
      ? items.findIndex((i) => i.value === current)
      : -1;

    let nextIdx: number;
    switch (direction) {
      case "first":
        nextIdx = 0;
        break;
      case "last":
        nextIdx = items.length - 1;
        break;
      case "next":
        nextIdx =
          currentIdx < 0
            ? 0
            : currentIdx >= items.length - 1
              ? propsRef.current.loop
                ? 0
                : items.length - 1
              : currentIdx + 1;
        break;
      case "prev":
        nextIdx =
          currentIdx < 0
            ? items.length - 1
            : currentIdx <= 0
              ? propsRef.current.loop
                ? items.length - 1
                : 0
              : currentIdx - 1;
        break;
      default:
        nextIdx = 0;
    }
    store.setState("highlightedValue", items[nextIdx]?.value ?? null);
  };

  // Mention insertion is implemented in MentionInput (needs DOM access).
  // Root exposes a dispatcher that MentionInput registers at mount.
  const mentionInsertRef = useRef<((value: string) => void) | null>(null);

  const onMentionInsert = (value: string) => {
    mentionInsertRef.current?.(value);
  };

  const configValue: ConfigContextValue = {
    collectionRef,
    contentId: autoContentId,
    disabled,
    editorRef,
    exactMatch,
    getEnabledItems,
    hasLabel,
    inputId: autoInputId,
    isItemVisible,
    itemsRef,
    labelId: autoLabelId,
    listRef,
    loop,
    modal,
    name,
    onFilter,
    onHighlightMove,
    onItemRegister,
    onItemsFilter,
    onMentionInsert,
    onOpenChange,
    onValueChange: setValue,
    readOnly: readonly,
    required,
    setHasLabel,
    tagSize,
    tagVariant,
    trigger: triggerProp,
  };

  // Provide a side-channel for MentionInput to register its insertion handler
  // and for apiRef/clear/etc. to reach back into editor internals.
  const editorApiRef = useRef<EditorApi | null>(null);

  // kept: stable wrapper so useImperativeHandle deps stay stable
  const stableOnOpenChange = useCallbackRef(onOpenChange);

  useImperativeHandle(
    apiRef,
    () => ({
      add: (val: string) => {
        editorApiRef.current?.addAtCaret(val);
      },
      clear: () => {
        editorApiRef.current?.clear();
      },
      close: () => stableOnOpenChange(false),
      focus: () => editorRef.current?.focus(),
      getInputValue: () => editorApiRef.current?.getInputValue() ?? "",
      getValue: () => editorApiRef.current?.getValue() ?? [],
      open: () => stableOnOpenChange(true),
    }),
    [stableOnOpenChange]
  );

  const renderedChildren = (
    <>
      {typeof children === "function" ? (
        <RenderPropChildren>{children}</RenderPropChildren>
      ) : (
        children
      )}
      {name && (
        <HiddenFormInput
          control={editorRef.current}
          disabled={disabled}
          name={name}
          readOnly={readonly}
          required={required}
          value={controlledValue ?? []}
        />
      )}
    </>
  );

  return (
    <StoreContext.Provider value={store}>
      <ConfigContext.Provider value={configValue}>
        <EditorApiContext.Provider
          value={{
            defaultSeedValues: defaultValue ?? valueProp ?? [],
            defaultTemplate,
            editorApiRef,
            mentionInsertRef,
          }}
        >
          {useRender({
            props: {
              "data-disabled": disabled ? "" : undefined,
              "data-readonly": readonly ? "" : undefined,
              "data-slot": "mention",
              ...mergeProps<"div">(
                {
                  children: renderedChildren,
                  className: cn(className),
                  ref: composedRef,
                },
                rootProps
              ),
            },
            render: render ?? <div />,
          })}
        </EditorApiContext.Provider>
      </ConfigContext.Provider>
    </StoreContext.Provider>
  );
}

function RenderPropChildren({
  children,
}: {
  children: (context: { value: string[]; open: boolean }) => ReactNode;
}) {
  const cfg = useConfig("RenderPropChildren");
  // Read the controlled value via a subscription pattern: derive from DOM.
  // `open` comes from the store.
  const open = useStore((s) => s.open);
  // Re-derive on every itemsVersion bump — also bumps on mention insert.
  useStore((s) => s.itemsVersion);
  const value = Array.from(
    cfg.editorRef.current?.querySelectorAll(`[${MENTION_SPAN_ATTR}]`) ?? []
  )
    .map((el) => (el as HTMLElement).dataset.value)
    .filter((v): v is string => Boolean(v));
  return <>{children({ open, value })}</>;
}

function HiddenFormInput({
  control,
  disabled,
  name,
  readOnly,
  required,
  value,
}: {
  control: HTMLElement | null;
  disabled: boolean;
  name: string;
  readOnly: boolean;
  required: boolean;
  value: string[];
}) {
  return (
    <VisuallyHiddenInput
      control={control}
      disabled={disabled}
      name={name}
      readOnly={readOnly}
      required={required}
      type="hidden"
      value={value.join(",")}
    />
  );
}

// ---------------------------------------------------------------------------
// Editor API channel — lets Root's apiRef reach into MentionInput internals.
// ---------------------------------------------------------------------------

const EditorApiContext = createContext<EditorApiContextValue | null>(null);

function useEditorApiContext() {
  const ctx = useContext(EditorApiContext);
  if (!ctx) {
    throw new Error(`\`MentionInput\` must be used within \`${ROOT_NAME}\``);
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// MentionLabel
// ---------------------------------------------------------------------------

export interface MentionLabelProps extends ComponentProps<"label"> {
  render?: useRender.RenderProp<ComponentProps<"label">>;
}

export function MentionLabel({
  render,
  className,
  ...props
}: MentionLabelProps) {
  const cfg = useConfig("MentionLabel");
  const { setHasLabel } = cfg;
  useEffect(() => {
    setHasLabel(true);
    return () => setHasLabel(false);
  }, [setHasLabel]);
  return useRender({
    props: {
      "data-disabled": cfg.disabled ? "" : undefined,
      "data-slot": "mention-label",
      ...mergeProps<"label">(
        {
          className: cn(
            // Layout & Size
            "px-0.5 py-1.5",
            // Typography
            "font-semibold text-sm",
            className
          ),
          htmlFor: cfg.inputId,
          id: cfg.labelId,
        },
        props
      ),
    },
    // biome-ignore lint/a11y/noLabelWithoutControl: htmlFor is supplied below
    render: render ?? <label />,
  });
}

// ---------------------------------------------------------------------------
// MentionInput — contenteditable <div>.
// ---------------------------------------------------------------------------

export interface MentionInputProps
  extends Omit<ComponentProps<"div">, "ref" | "size" | "children"> {
  /**
   * When true, Enter inserts a newline (native contenteditable behavior).
   * When false, Enter is suppressed unless it accepts a popover item.
   */
  multiline?: boolean;
  placeholder?: string;
  ref?: Ref<HTMLDivElement>;
}

export function MentionInput(props: MentionInputProps) {
  const {
    className,
    multiline = false,
    onBeforeInput,
    onBlur,
    onFocus,
    onInput,
    onKeyDown,
    onPaste,
    placeholder,
    ref,
    ...inputProps
  } = props;

  const cfg = useConfig("MentionInput");
  const store = useStoreInstance("MentionInput");
  const { mentionInsertRef, editorApiRef, defaultTemplate, defaultSeedValues } =
    useEditorApiContext();
  const open = useStore((s) => s.open);
  const highlightedValue = useStore((s) => s.highlightedValue);

  const composedRef = useComposedRefs(
    ref as Ref<HTMLDivElement>,
    cfg.editorRef as Ref<HTMLDivElement>
  );

  const activeDescendantId = highlightedValue
    ? cfg.itemsRef.current?.get(highlightedValue)?.domId
    : undefined;

  // Placeholder visibility — recomputed on each `input` event.
  const [isEmpty, setIsEmpty] = useState(true);

  // Prevent re-seeding on rerender; seeding runs exactly once.
  const seededRef = useRef(false);

  // Create a mention span as plain inline text (Pattern 1). Participates in
  // the normal text flow — no `contenteditable="false"` — so native
  // `::selection` renders it identically to surrounding text. Atomicity is
  // enforced in the keydown handler (Backspace/Delete at a span edge deletes
  // the whole span).
  const mentionTagClass = mentionTagVariants({
    size: cfg.tagSize,
    variant: cfg.tagVariant,
  });
  const createMentionSpan = (value: string, label: string) => {
    const span = document.createElement("span");
    span.setAttribute(MENTION_SPAN_ATTR, "");
    span.setAttribute(MENTION_VALUE_ATTR, value);
    span.className = mentionTagClass;
    span.textContent = `${cfg.trigger}${label}`;
    return span;
  };

  // Derive the current value list from live `[data-mention]` spans in DOM
  // order. No portal bookkeeping needed now that mention content lives
  // directly inside the span as text.
  const reconcile = () => {
    const editor = cfg.editorRef.current;
    if (!editor) return [] as string[];
    const liveValues: string[] = [];
    for (const el of editor.querySelectorAll(`[${MENTION_SPAN_ATTR}]`)) {
      const val = (el as HTMLElement).getAttribute(MENTION_VALUE_ATTR);
      if (val) liveValues.push(val);
    }
    setIsEmpty(editor.textContent?.length === 0);
    return liveValues;
  };

  // Sync derived value list to the controlled value.
  const syncValue = () => {
    const list = reconcile();
    cfg.onValueChange(list);
  };

  // Build editor content from a template string.
  // Runs once on mount; uses `createElement` + `createTextNode` exclusively.
  const seedFromTemplate = (template: string, values: readonly string[]) => {
    const editor = cfg.editorRef.current;
    if (!editor) return;
    editor.textContent = "";
    if (!template) return;

    const items = cfg.itemsRef.current;
    const getLabel = (val: string) => items?.get(val)?.label ?? val;

    let cursor = 0;

    // Scan left-to-right for the earliest `trigger+value` token at each
    // position, preferring the longest match to avoid prefix collisions.
    while (cursor < template.length) {
      let matched: { value: string; start: number; end: number } | null = null;
      for (const value of values) {
        const token = `${cfg.trigger}${value}`;
        const idx = template.indexOf(token, cursor);
        if (idx === -1) continue;
        if (!matched || idx < matched.start) {
          matched = { end: idx + token.length, start: idx, value };
        } else if (
          idx === matched.start &&
          token.length > matched.end - matched.start
        ) {
          matched = { end: idx + token.length, start: idx, value };
        }
      }
      if (!matched) {
        editor.appendChild(document.createTextNode(template.slice(cursor)));
        break;
      }
      if (matched.start > cursor) {
        editor.appendChild(
          document.createTextNode(template.slice(cursor, matched.start))
        );
      }
      const label = getLabel(matched.value);
      editor.appendChild(createMentionSpan(matched.value, label));
      cursor = matched.end;
    }

    setIsEmpty(editor.textContent?.length === 0);
  };

  // Seed once after items have had a chance to register so the seeding
  // walker can resolve each value's label. One RAF is sufficient in practice
  // (items mount via useIsomorphicLayoutEffect, before this effect's RAF).
  useIsomorphicLayoutEffect(() => {
    if (seededRef.current) return;
    seededRef.current = true;
    requestAnimationFrame(() => {
      seedFromTemplate(defaultTemplate, defaultSeedValues);
      syncValue();
    });
  }, [defaultSeedValues, defaultTemplate, seedFromTemplate, syncValue]);

  // ----- Trigger detection -----------------------------------------------
  const closeTrigger = () => {
    const state = store.getState();
    if (state.open) cfg.onOpenChange(false);
    if (state.filter) store.setState("filter", "");
    if (state.triggerRange) store.setState("triggerRange", null);
  };

  const detectTrigger = () => {
    if (cfg.disabled || cfg.readOnly) return;
    if (store.getState().isComposing) return;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      closeTrigger();
      return;
    }
    const editor = cfg.editorRef.current;
    if (!editor) return;
    const range = selection.getRangeAt(0);
    if (!range.collapsed) {
      closeTrigger();
      return;
    }
    const node = range.startContainer;
    if (!editor.contains(node) || node.nodeType !== Node.TEXT_NODE) {
      closeTrigger();
      return;
    }
    const text = node.textContent ?? "";
    const caretOffset = range.startOffset;
    const trigger = cfg.trigger;

    // Walk backward until we find trigger char, whitespace, or start of node.
    let i = caretOffset - 1;
    let triggerIdx = -1;
    while (i >= 0) {
      const ch = text[i];
      if (ch === trigger) {
        triggerIdx = i;
        break;
      }
      // Browsers may swap our inserted U+0020 for NBSP (U+00A0) inside
      // contenteditable to prevent collapse — treat both as boundaries.
      if (ch && /\s/.test(ch)) break;
      i--;
    }
    if (triggerIdx === -1) {
      closeTrigger();
      return;
    }

    // Ensure trigger isn't glued to a prior word (e.g. email "user@domain").
    if (triggerIdx > 0) {
      const prevChar = text[triggerIdx - 1];
      if (!(prevChar && /\s/.test(prevChar))) {
        closeTrigger();
        return;
      }
    } else {
      // triggerIdx === 0 — inspect prior DOM sibling. Mention spans and <br>
      // are acceptable boundaries; a text node ending in a non-space char is
      // not (trigger would be glued to a prior word).
      let sibling = node.previousSibling;
      while (
        sibling &&
        sibling.nodeType === Node.TEXT_NODE &&
        sibling.textContent === ""
      ) {
        sibling = sibling.previousSibling;
      }
      if (sibling && sibling.nodeType === Node.TEXT_NODE) {
        const tail = sibling.textContent ?? "";
        const lastChar = tail.slice(-1);
        if (lastChar && !/\s/.test(lastChar)) {
          closeTrigger();
          return;
        }
      }
    }

    const filter = text.slice(triggerIdx + 1, caretOffset);
    if (/\s/.test(filter)) {
      closeTrigger();
      return;
    }

    const triggerRange = document.createRange();
    triggerRange.setStart(node, triggerIdx);
    triggerRange.setEnd(node, caretOffset);

    store.setState("triggerRange", triggerRange);
    store.setState("filter", filter);
    cfg.onItemsFilter();
    cfg.onOpenChange(true);
  };

  // ----- Mention insertion ------------------------------------------------
  const insertMention = (value: string, atCaret = false) => {
    if (cfg.disabled || cfg.readOnly) return;
    const editor = cfg.editorRef.current;
    if (!editor) return;
    const item = cfg.getEnabledItems().find((i) => i.value === value);
    const label = item?.label ?? value;

    let range: Range | null = null;
    if (!atCaret) {
      range = store.getState().triggerRange;
    }
    if (!range) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
        range = sel.getRangeAt(0).cloneRange();
      } else {
        // Fallback: append at end.
        range = document.createRange();
        range.selectNodeContents(editor);
        range.collapse(false);
      }
    }

    // Remove the trigger + filter text (if present).
    range.deleteContents();

    const span = createMentionSpan(value, label);
    const spaceNode = document.createTextNode(" ");

    range.insertNode(spaceNode);
    range.insertNode(span);

    // Place caret right after the non-breaking space.
    const sel = window.getSelection();
    if (sel) {
      const newRange = document.createRange();
      newRange.setStart(spaceNode, 1);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
    }

    store.setState("triggerRange", null);
    store.setState("filter", "");
    cfg.onOpenChange(false);
    syncValue();
  };

  // Register insertion handler on the Root's side-channel so the item-click
  // path can reach us.
  useIsomorphicLayoutEffect(() => {
    mentionInsertRef.current = (value: string) => insertMention(value, false);
    return () => {
      mentionInsertRef.current = null;
    };
  }, [insertMention, mentionInsertRef]);

  // Register editor API for apiRef (clear / add / getValue / getInputValue).
  useIsomorphicLayoutEffect(() => {
    editorApiRef.current = {
      addAtCaret: (val: string) => insertMention(val, true),
      clear: () => {
        const editor = cfg.editorRef.current;
        if (!editor) return;
        editor.textContent = "";
        setIsEmpty(true);
        cfg.onValueChange([]);
        editor.focus();
      },
      getInputValue: () => cfg.editorRef.current?.textContent ?? "",
      getValue: () => reconcile(),
    };
    return () => {
      editorApiRef.current = null;
    };
  }, [cfg, editorApiRef, insertMention, reconcile]);

  // ----- Input ------------------------------------------------------------
  const handleInput = (event: ReactInputEvent<HTMLDivElement>) => {
    if (cfg.disabled || cfg.readOnly) return;
    detectTrigger();
    syncValue();
    onInput?.(event);
  };

  const handleBeforeInput = (event: ReactInputEvent<HTMLDivElement>) => {
    onBeforeInput?.(event);
  };

  // ----- Composition (IME) ------------------------------------------------
  const handleCompositionStart = () => {
    store.setState("isComposing", true);
  };

  const handleCompositionEnd = () => {
    store.setState("isComposing", false);
    detectTrigger();
    syncValue();
  };

  // ----- Keydown ----------------------------------------------------------
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const isOpen = store.getState().open;

    if (isOpen) {
      const isNavigationKey = [
        "ArrowDown",
        "ArrowUp",
        "Enter",
        "Escape",
        "Tab",
        "Home",
        "End",
      ].includes(event.key);
      if (isNavigationKey && event.key !== "Tab") {
        event.preventDefault();
      }

      function closeMenu() {
        cfg.onOpenChange(false);
        store.setState("highlightedValue", null);
        store.setState("filter", "");
        store.setState("triggerRange", null);
      }

      function selectHighlighted() {
        const highlighted = store.getState().highlightedValue;
        if (cfg.disabled || cfg.readOnly || !highlighted) return;
        insertMention(highlighted, false);
      }

      switch (event.key) {
        case "Enter": {
          const highlighted = store.getState().highlightedValue;
          if (!highlighted) {
            closeMenu();
            return;
          }
          event.preventDefault();
          selectHighlighted();
          break;
        }
        case "Tab": {
          const highlighted = store.getState().highlightedValue;
          if (highlighted && !(cfg.disabled || cfg.readOnly)) {
            event.preventDefault();
            insertMention(highlighted, false);
            return;
          }
          if (cfg.modal) event.preventDefault();
          closeMenu();
          break;
        }
        case "ArrowDown": {
          if (cfg.readOnly) return;
          const highlighted = store.getState().highlightedValue;
          cfg.onHighlightMove(highlighted ? "next" : "first");
          break;
        }
        case "ArrowUp": {
          if (cfg.readOnly) return;
          const highlighted = store.getState().highlightedValue;
          cfg.onHighlightMove(highlighted ? "prev" : "last");
          break;
        }
        case "Home": {
          if (event.metaKey || event.ctrlKey) return;
          if (cfg.readOnly) return;
          event.preventDefault();
          cfg.onHighlightMove("first");
          break;
        }
        case "End": {
          if (event.metaKey || event.ctrlKey) return;
          if (cfg.readOnly) return;
          event.preventDefault();
          cfg.onHighlightMove("last");
          break;
        }
        case "Escape": {
          closeMenu();
          break;
        }
        default:
          break;
      }
      return;
    }

    // Popover closed: only intercept Enter for single-line mode.
    if (!multiline && event.key === "Enter") {
      event.preventDefault();
    }

    // Atomic delete: Backspace / Delete at a mention span edge removes the
    // whole span. Without this, Pattern 1 would let users chip characters
    // off the mention label one at a time (since the span is editable
    // plain text now, not a `contenteditable="false"` atom).
    if (cfg.disabled || cfg.readOnly) return;
    if (event.key !== "Backspace" && event.key !== "Delete") return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const editor = cfg.editorRef.current;
    if (!editor?.contains(range.startContainer)) return;
    const span = getAdjacentMentionSpan(
      range,
      event.key === "Backspace" ? "before" : "after"
    );
    if (!span) return;
    event.preventDefault();
    span.remove();
    syncValue();
  };

  // ----- Paste ------------------------------------------------------------
  const handlePaste = (event: ReactClipboardEvent<HTMLDivElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented) return;
    if (cfg.disabled || cfg.readOnly) return;
    event.preventDefault();

    const pasted = event.clipboardData.getData("text/plain");
    if (!pasted) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const editor = cfg.editorRef.current;
    if (!editor) return;
    const range = selection.getRangeAt(0);
    if (!editor.contains(range.startContainer)) return;

    range.deleteContents();

    const items = cfg.getEnabledItems();
    const itemByNormValue = new Map(
      items.map((i) => [normalizeWithGaps(i.value), i])
    );

    const fragment = document.createDocumentFragment();
    const triggerChar = cfg.trigger;
    const parts = pasted.split(triggerChar);

    if (parts[0]) {
      fragment.appendChild(document.createTextNode(parts[0]));
    }

    for (let i = 1; i < parts.length; i++) {
      const part = parts[i] ?? "";
      const words = part.split(/(\s+)/);
      let foundItem: ItemData | null = null;
      let consumedSegments = 0;
      for (
        let wordCount = Math.ceil(words.length / 2);
        wordCount > 0;
        wordCount--
      ) {
        const candidateWords = words
          .slice(0, wordCount * 2 - 1)
          .filter((_, index) => index % 2 === 0);
        const candidateText = candidateWords.join(" ").trim();
        if (!candidateText) continue;
        const hit = itemByNormValue.get(normalizeWithGaps(candidateText));
        if (hit) {
          foundItem = hit;
          consumedSegments = wordCount * 2 - 1;
          break;
        }
      }

      if (foundItem) {
        fragment.appendChild(
          createMentionSpan(foundItem.value, foundItem.label)
        );
        const remaining = words.slice(consumedSegments).join("");
        if (remaining) {
          fragment.appendChild(document.createTextNode(remaining));
        }
      } else {
        fragment.appendChild(document.createTextNode(triggerChar + part));
      }
    }

    const lastNode = fragment.lastChild;
    range.insertNode(fragment);
    if (lastNode) {
      const sel = window.getSelection();
      if (sel) {
        const newRange = document.createRange();
        if (lastNode.nodeType === Node.TEXT_NODE) {
          newRange.setStart(lastNode, (lastNode.textContent ?? "").length);
        } else {
          newRange.setStartAfter(lastNode);
        }
        newRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(newRange);
      }
    }

    syncValue();
  };

  // ----- Form reset -------------------------------------------------------
  useEffect(() => {
    const editor = cfg.editorRef.current;
    if (!editor) return;
    const form = editor.closest("form");
    if (!form) return;
    function onReset() {
      if (!editor) return;
      editor.textContent = "";
      setIsEmpty(true);
      cfg.onValueChange([]);
    }
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [cfg]);

  // ----- Focus / blur placeholder toggling -------------------------------
  const handleFocus = (event: ReactFocusEvent<HTMLDivElement>) => {
    onFocus?.(event);
  };

  const handleBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    closeTrigger();
    onBlur?.(event);
  };

  // Chrome + inner editor classes derived from Input/Textarea so the Mention
  // editor matches the rest of the form-control family pixel-for-pixel. For
  // single-line (contenteditable as input) reuse `inputInnerClass`; for
  // multiline (contenteditable as textarea) reuse `textareaInnerClass` with
  // `fieldSizing: false` (field-sizing-content only works on native
  // textareas). The inner classes get `whitespace-pre-wrap break-words`
  // appended because contenteditable needs explicit wrap control.
  const editorInnerBase = multiline
    ? textareaInnerClass({ fieldSizing: false })
    : inputInnerClass();
  const editorClass = cn(
    editorInnerBase,
    "whitespace-pre-wrap break-words",
    // Single-line: match line-height to the shell's content height so the
    // contenteditable's inline text + chips render vertically centered while
    // the editor itself still fills the shell (no double-ring with focus
    // outline). Multiline uses its own multi-line leading.
    !multiline && "leading-field-md sm:leading-field-sm",
    className
  );

  return (
    <span
      className={cn(
        inputShellBase,
        inputShellState,
        !multiline && inputShellHeight()
      )}
      data-slot="mention-input-control"
    >
      {/* role="combobox" supports aria-expanded/-autocomplete/-controls;
          aria-multiline is not part of its spec surface so we encode
          multiline semantics via a data-* attr instead. Screen readers still
          announce newlines inside contenteditable natively. */}
      <div
        aria-activedescendant={activeDescendantId}
        aria-autocomplete="list"
        aria-controls={cfg.contentId}
        aria-disabled={cfg.disabled || undefined}
        aria-expanded={open}
        aria-label={
          cfg.hasLabel || inputProps["aria-label"] ? undefined : placeholder
        }
        aria-labelledby={cfg.hasLabel ? cfg.labelId : undefined}
        aria-readonly={cfg.readOnly || undefined}
        aria-required={cfg.required || undefined}
        autoCapitalize="off"
        autoCorrect="off"
        className={editorClass}
        contentEditable={!(cfg.disabled || cfg.readOnly)}
        data-disabled={cfg.disabled ? "" : undefined}
        data-multiline={multiline ? "" : undefined}
        data-readonly={cfg.readOnly ? "" : undefined}
        data-slot="mention-input"
        id={cfg.inputId}
        onBeforeInput={handleBeforeInput}
        onBlur={handleBlur}
        onCompositionEnd={handleCompositionEnd}
        onCompositionStart={handleCompositionStart}
        onFocus={handleFocus}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        ref={composedRef}
        role="combobox"
        spellCheck={false}
        suppressContentEditableWarning
        tabIndex={0}
        {...inputProps}
      />
      {isEmpty && placeholder ? (
        <span
          aria-hidden
          className={cn(
            // Position overlay on top of the editor, copying editor's own
            // padding/line-height so glyphs land at the same baseline.
            "pointer-events-none absolute inset-0",
            editorInnerBase,
            !multiline && "leading-field-md sm:leading-field-sm",
            "text-placeholder"
          )}
          data-slot="mention-placeholder"
        >
          {placeholder}
        </span>
      ) : null}
    </span>
  );
}

// ---------------------------------------------------------------------------
// MentionPortal
// ---------------------------------------------------------------------------

export interface MentionPortalProps {
  children?: ReactNode;
  container?: Element | DocumentFragment | null;
}

export function MentionPortal({ children, container }: MentionPortalProps) {
  const mounted = useSyncExternalStore(
    portalSubscribe,
    portalGetSnapshot,
    portalGetServerSnapshot
  );
  const target = container ?? (mounted ? globalThis.document?.body : null);
  if (!target) return null;
  return ReactDOM.createPortal(children, target);
}

function portalSubscribe() {
  return () => {};
}
function portalGetSnapshot() {
  return true;
}
function portalGetServerSnapshot() {
  return false;
}

// ---------------------------------------------------------------------------
// MentionContent — anchored popover (floating-ui/react-dom + hand-rolled
// dismiss).
// ---------------------------------------------------------------------------

export interface MentionContentProps extends ComponentProps<"div"> {
  /** @default "start" */
  align?: Align;
  /** @default 0 */
  alignOffset?: number;
  /** @default 0 */
  arrowPadding?: number;
  /** @default true */
  avoidCollisions?: boolean;
  collisionBoundary?:
    | Element
    | Element[]
    | "clippingAncestors"
    | null
    | undefined;
  collisionPadding?: number | Partial<Record<Side, number>> | undefined;
  /**
   * Constrain popover max dimensions to the available space reported by the
   * `size` middleware.
   * @default false
   */
  fitViewport?: boolean;
  /** @default false — keep rendered even when closed. */
  forceMount?: boolean;
  /** @default false */
  hideWhenDetached?: boolean;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: MouseEvent | TouchEvent) => void;
  render?: useRender.RenderProp<ComponentProps<"div">>;
  /** @default "bottom" */
  side?: Side;
  /** @default 4 */
  sideOffset?: number;
  /** @default false */
  sticky?: boolean | "partial";
  /** @default "absolute" */
  strategy?: "absolute" | "fixed";
  /** @default true */
  trackAnchor?: boolean;
}

export function MentionContent(props: MentionContentProps) {
  const {
    align = "start",
    alignOffset = 0,
    arrowPadding = 0,
    avoidCollisions = true,
    children,
    className,
    collisionBoundary,
    collisionPadding,
    fitViewport = false,
    forceMount = false,
    hideWhenDetached = false,
    onEscapeKeyDown,
    onPointerDownOutside,
    ref,
    render,
    side = "bottom",
    sideOffset = 4,
    sticky = false,
    strategy = "absolute",
    style,
    trackAnchor = true,
    ...contentProps
  } = props;

  const cfg = useConfig("MentionContent");
  const open = useStore((s) => s.open);
  const triggerRange = useStore((s) => s.triggerRange);

  const [mounted, setMounted] = useState<boolean>(open || forceMount);
  const positionerRef = useRef<HTMLElement | null>(null);
  const arrowRef = useRef<HTMLElement | null>(null);

  // Virtual anchor derived from the live `triggerRange`. The Range is kept
  // current by the browser — no manual geometry math required.
  const anchor = useMemo<VirtualElement | null>(() => {
    if (!triggerRange) return null;
    return {
      contextElement: cfg.editorRef.current ?? undefined,
      getBoundingClientRect() {
        return triggerRange.getBoundingClientRect();
      },
      getClientRects() {
        return triggerRange.getClientRects();
      },
    };
  }, [cfg.editorRef, triggerRange]); // kept: floating-ui caches reference identity internally

  const placement = toPlacement(side, align);

  const [availableHeight, setAvailableHeight] = useState<number | null>(null);
  const [availableWidth, setAvailableWidth] = useState<number | null>(null);

  // kept: floating-ui middleware array passed by reference; identity churn re-runs setup
  const middleware = useMemo(() => {
    const arr: ReturnType<typeof offset>[] = [
      offset({ alignmentAxis: alignOffset, mainAxis: sideOffset }),
    ];
    if (avoidCollisions) {
      arr.push(
        flip({
          padding: collisionPadding,
          ...(collisionBoundary ? { boundary: collisionBoundary } : {}),
        })
      );
      if (sticky !== false) {
        const shiftOptions: Parameters<typeof shift>[0] = {
          padding: collisionPadding,
          ...(collisionBoundary ? { boundary: collisionBoundary } : {}),
        };
        if (sticky === "partial") {
          shiftOptions.limiter = limitShift();
        } else {
          shiftOptions.mainAxis = true;
          shiftOptions.crossAxis = true;
        }
        arr.push(shift(shiftOptions));
      }
    }
    arr.push(arrow({ element: arrowRef, padding: arrowPadding }));
    if (fitViewport) {
      arr.push(
        size({
          apply({ availableHeight: h, availableWidth: w }) {
            setAvailableHeight(h);
            setAvailableWidth(w);
          },
          padding: collisionPadding,
        })
      );
    }
    if (hideWhenDetached) {
      arr.push(hide({ strategy: "referenceHidden" }));
    }
    return arr;
  }, [
    alignOffset,
    arrowPadding,
    avoidCollisions,
    collisionBoundary,
    collisionPadding,
    fitViewport,
    hideWhenDetached,
    sideOffset,
    sticky,
  ]);

  const floating = useFloating({
    elements: {
      reference: anchor,
    },
    middleware,
    // Gate on a non-null anchor — otherwise autoUpdate subscribes on a null
    // reference and never recovers once the anchor appears (floating-ui v2
    // caches the reference internally).
    open: mounted && open && anchor !== null,
    placement: placement as Parameters<typeof useFloating>[0] extends
      | { placement?: infer P }
      | undefined
      ? P extends string
        ? P
        : never
      : never,
    strategy,
    whileElementsMounted: trackAnchor ? autoUpdate : undefined,
  });

  const { side: computedSide, align: computedAlign } = fromPlacement(
    floating.placement
  );

  const arrowData = floating.middlewareData.arrow;
  const arrowStyles: CSSProperties = arrowData
    ? {
        left: arrowData.x,
        position: "absolute",
        top: arrowData.y,
      }
    : {};
  const arrowUncentered = Boolean(arrowData?.centerOffset);

  const setPositionerWrapper = useCallback(
    (node: HTMLElement | null) => {
      positionerRef.current = node;
      floating.refs.setFloating(node);
    },
    [floating.refs]
  ); // kept: callback ref — identity change triggers detach/reattach

  const setContentNode = useCallback(
    (node: HTMLElement | null) => {
      cfg.listRef.current = node;
    },
    [cfg.listRef]
  ); // kept: callback ref — identity change triggers detach/reattach

  const composedRef = useComposedRefs(ref as Ref<HTMLElement>, setContentNode);

  useEffect(() => {
    if (open || forceMount) {
      setMounted(true);
      return;
    }
    const el = positionerRef.current;
    const ac = new AbortController();
    runAfterAnimations(el, () => setMounted(false), ac.signal);
    return () => ac.abort();
  }, [forceMount, open]);

  useDismiss({
    enabled: open,
    floatingRef: positionerRef,
    onDismiss: () => cfg.onOpenChange(false),
    onEscapeKeyDown,
    onPointerDownOutside,
    referenceRef: cfg.editorRef,
  });

  useScrollLock(cfg.modal && open);

  const floatingRootContext = useFloatingRootContext({
    elements: {
      floating: positionerRef.current,
      reference: cfg.editorRef.current,
    },
    onOpenChange: (next) => cfg.onOpenChange(next),
    open,
  });

  const contentContext: MentionContentContextValue = {
    align: computedAlign,
    arrowRef,
    arrowStyles,
    arrowUncentered,
    forceMount,
    side: computedSide,
  };

  const referenceHidden = Boolean(
    hideWhenDetached && floating.middlewareData.hide?.referenceHidden
  );
  const positionerStyle: CSSProperties = {
    ...floating.floatingStyles,
    transform: floating.isPositioned
      ? floating.floatingStyles.transform
      : "translate(0, -200%)",
    ...(referenceHidden ? { pointerEvents: "none", visibility: "hidden" } : {}),
  };

  const composedStyle: CSSProperties = {
    ...style,
    ...(!open && forceMount ? { visibility: "hidden" } : {}),
    ...(fitViewport && availableHeight !== null
      ? { maxHeight: availableHeight }
      : {}),
    ...(fitViewport && availableWidth !== null
      ? { maxWidth: availableWidth }
      : {}),
  };

  const renderedContent = useRender({
    enabled: mounted,
    props: {
      "data-align": computedAlign,
      "data-side": computedSide,
      "data-slot": "mention-content",
      "data-state": getDataState(open),
      ...mergeProps<"div">(
        {
          "aria-orientation": "vertical",
          id: cfg.contentId,
          role: "listbox",
          ...(cfg.hasLabel && { "aria-labelledby": cfg.labelId }),
          children,
          className: cn(
            // Shared popup chrome (bg-popover, border, shadow, dark mode)
            popoverPopup,
            // Mention-specific layout + typography
            "z-50 flex-col overflow-hidden p-1 text-popover-foreground",
            // Open/Closed animations — driven by manual data-state attr
            // (mention uses floating-ui directly, not Base UI's Popup, so
            // shared popoverAnimationClass / data-starting-style rules don't fire)
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            // Side slide-in
            "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
            // Animation states
            "data-[state=closed]:animate-out data-[state=open]:animate-in",
            className
          ),
          ref: composedRef,
          style: composedStyle,
        },
        contentProps
      ),
    },
    render: render ?? <div />,
  });

  if (!mounted) return null;

  return (
    <MentionPortal>
      <MentionContentContext.Provider value={contentContext}>
        <FloatingFocusManager
          context={floatingRootContext}
          disabled={!open}
          initialFocus={
            cfg.editorRef as unknown as RefObject<HTMLElement | null>
          }
          modal={false}
          returnFocus={false}
          visuallyHiddenDismiss
        >
          <div ref={setPositionerWrapper} style={positionerStyle}>
            {renderedContent as ReactElement}
          </div>
        </FloatingFocusManager>
      </MentionContentContext.Provider>
    </MentionPortal>
  );
}

// ---------------------------------------------------------------------------
// MentionArrow
// ---------------------------------------------------------------------------

export interface MentionArrowProps extends ComponentProps<"span"> {
  render?: useRender.RenderProp<ComponentProps<"span">>;
}

export function MentionArrow({
  className,
  render,
  style,
  ...props
}: MentionArrowProps) {
  const ctx = useContentContext("MentionArrow");
  return useRender({
    props: {
      "data-align": ctx.align,
      "data-side": ctx.side,
      "data-slot": "mention-arrow",
      "data-uncentered": ctx.arrowUncentered ? "" : undefined,
      ...mergeProps<"span">(
        {
          className: cn(
            // Layout & Size
            "block size-2",
            // Shape & Border
            "rotate-45 border bg-popover",
            className
          ),
          ref: ctx.arrowRef as Ref<HTMLSpanElement>,
          style: { ...ctx.arrowStyles, ...style },
        },
        props
      ),
    },
    render: render ?? <span />,
  });
}

// ---------------------------------------------------------------------------
// MentionItem
// ---------------------------------------------------------------------------

export interface MentionItemProps
  extends Omit<ComponentProps<"div">, "children"> {
  children?: ReactNode;
  disabled?: boolean;
  label?: string;
  render?: useRender.RenderProp<ComponentProps<"div">>;
  value: string;
}

export function MentionItem(props: MentionItemProps) {
  const {
    children,
    className,
    disabled = false,
    label: labelProp,
    onClick,
    onPointerDown,
    onPointerMove,
    ref,
    render,
    value,
    ...itemProps
  } = props;

  const cfg = useConfig("MentionItem");
  const store = useStoreInstance("MentionItem");
  const isHighlighted = useStore((s) => s.highlightedValue === value);
  const filter = useStore((s) => s.filter);
  const itemsVersion = useStore((s) => s.itemsVersion);

  const domId = useId();
  const itemRef = useRef<HTMLElement | null>(null);
  const composedRef = useComposedRefs(ref as Ref<HTMLElement>, itemRef);

  const label = labelProp ?? value;
  const itemDisabled = disabled || cfg.disabled;

  useIsomorphicLayoutEffect(() => {
    if (value === "") {
      throw new Error("`MentionItem` value cannot be an empty string");
    }
    return cfg.onItemRegister({
      disabled: itemDisabled,
      domId,
      label,
      ref: itemRef,
      value,
    });
  }, [cfg, domId, itemDisabled, label, value]);

  const isVisible = getItemVisibility(cfg, value, filter, itemsVersion);

  const itemCtx: MentionItemContextValue = {
    disabled: itemDisabled,
    domId,
    label,
    value,
  };

  const handleClick = () => {
    if (itemDisabled) return;
    cfg.onMentionInsert(value);
    cfg.editorRef.current?.focus();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (itemDisabled) return;
    const target = event.target;
    if (target instanceof HTMLElement) {
      if (target.hasPointerCapture(event.pointerId)) {
        target.releasePointerCapture(event.pointerId);
      }
    }
    // Don't steal focus from the editor.
    if (event.button === 0 && !event.ctrlKey) {
      event.preventDefault();
    }
  };

  const handlePointerMove = () => {
    if (itemDisabled) return;
    if (store.getState().highlightedValue !== value) {
      store.setState("highlightedValue", value);
    }
  };

  const renderedItem = useRender({
    enabled: isVisible,
    props: {
      [DATA_ITEM_ATTR]: "",
      "data-disabled": itemDisabled ? "" : undefined,
      "data-highlighted": isHighlighted ? "" : undefined,
      "data-selected": undefined,
      "data-slot": "mention-item",
      "data-value": value,
      ...mergeProps<"div">(
        {
          "aria-disabled": itemDisabled || undefined,
          "aria-labelledby": domId,
          children,
          className: cn(
            // Layout & Size
            "relative flex w-full items-center gap-2",
            // Shape & Border
            "select-none rounded-sm px-2 py-1.5 outline-hidden",
            // Typography
            "text-sm",
            // Highlighted state
            "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
            // Disabled state
            "data-disabled:disabled-state",
            className
          ),
          id: domId,
          onClick: handleClick,
          onPointerDown: handlePointerDown,
          onPointerMove: handlePointerMove,
          ref: composedRef,
          role: "option",
        },
        { onClick, onPointerDown, onPointerMove, ...itemProps }
      ),
    },
    render: render ?? <div />,
  });

  if (!isVisible) return null;

  return (
    <MentionItemContext.Provider value={itemCtx}>
      {renderedItem}
    </MentionItemContext.Provider>
  );
}
