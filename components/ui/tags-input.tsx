"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { XIcon } from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type ChangeEvent as ReactChangeEvent,
  type ClipboardEvent as ReactClipboardEvent,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type Ref,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useCallbackRef } from "~/hooks/use-callback-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "TagsInput";
const DATA_ITEM_ATTR = "data-tags-input-item";

/**
 * Placement of tag chips relative to the input.
 * - `"inline"`: chips share the same row as the input (tags before input)
 * - `"below"`: input is on its own row and chips render underneath
 */
export type TagsPlacement = "inline" | "below";

/** Imperative handle exposed via `apiRef` for programmatic control. */
export interface TagsInputApi {
  /** Add a tag as if the user typed it; returns `true` when accepted. */
  add: (value: string) => boolean;
  /** Remove every tag and focus the input. */
  clear: () => void;
  /** Enter edit mode for the tag at `index` (no-op unless `editable`). */
  edit: (index: number) => void;
  /** Focus the text input. */
  focus: () => void;
  /** Read the current tag array. */
  getValue: () => string[];
}

// ---------------------------------------------------------------------------
// Store — volatile state (value + navigation + invalid flag).
// Consumers subscribe to slices via `useStore(selector)`; items only re-render
// when their specific slice changes, not on every unrelated keystroke.
// ---------------------------------------------------------------------------

interface StoreState {
  editingIndex: number | null;
  highlightedIndex: number | null;
  isInvalidInput: boolean;
  value: string[];
}

interface Store {
  getState: () => StoreState;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
}

function createStore(initial: StoreState): Store {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    setState: (key, value) => {
      if (state[key] === value) return;
      state = { ...state, [key]: value };
      for (const cb of listeners) cb();
    },
    subscribe: (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}

const StoreContext = createContext<Store | null>(null);

function useStore<T>(selector: (state: StoreState) => T): T {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error(`\`useStore\` must be used within \`${ROOT_NAME}\``);
  }
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

// ---------------------------------------------------------------------------
// Config context — stable handlers + config.
// Separated from the store so changes to volatile state don't cascade into
// config consumers (label / list / input / clear), which are cheap to render
// but pointless to re-render on every highlighted-index change.
// ---------------------------------------------------------------------------

interface ConfigContextValue {
  addOnPaste: boolean;
  addOnTab: boolean;
  blurBehavior: "add" | "clear" | undefined;
  collectionRef: RefObject<HTMLElement | null>;
  delimiter: string;
  disabled: boolean;
  disabledIndicesRef: RefObject<Set<number>>;
  displayValue: (value: string) => string;
  editable: boolean;
  hasLabel: boolean;
  id: string;
  inputId: string;
  inputRef: RefObject<HTMLInputElement | null>;
  labelId: string;
  loop: boolean;
  max: number;
  onInputKeydown: (event: ReactKeyboardEvent) => void;
  onItemAdd: (textValue: string, options?: { viaPaste?: boolean }) => boolean;
  onItemLeave: () => void;
  onItemRemove: (index: number) => void;
  onItemUpdate: (index: number, newTextValue: string) => void;
  onResetInvalid: () => void;
  onValueChange: (value: string[]) => void;
  placement: TagsPlacement;
  readOnly: boolean;
  setEditingIndex: (index: number | null) => void;
  setHasLabel: (mounted: boolean) => void;
  setHighlightedIndex: (index: number | null) => void;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

function useConfig(consumer: string): ConfigContextValue {
  const ctx = useContext(ConfigContext);
  if (!ctx) {
    throw new Error(`\`${consumer}\` must be used within \`${ROOT_NAME}\``);
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Per-item context — identity only. Volatile state (highlighted/editing) is
// read from the store via `useStore`.
// ---------------------------------------------------------------------------

interface TagsInputItemContextValue {
  disabled: boolean;
  id: string;
  index: number;
  textId: string;
  value: string;
}

const TagsInputItemContext = createContext<TagsInputItemContextValue | null>(
  null
);

function useItemContext(consumer: string): TagsInputItemContextValue {
  const ctx = useContext(TagsInputItemContext);
  if (!ctx) {
    throw new Error(`\`${consumer}\` must be used within \`TagsInputItem\``);
  }
  return ctx;
}

// Returns indices in [0, valueLength) that are NOT in the disabled set.
// Disabled state comes from a ref populated by per-item effects, so keyboard
// navigation works even when items move into a portal (e.g. dnd-kit overlay).
function getEnabledIndices(
  valueLength: number,
  disabled: Set<number> | undefined
): number[] {
  const out: number[] = [];
  for (let i = 0; i < valueLength; i++) {
    if (!disabled?.has(i)) out.push(i);
  }
  return out;
}

export interface TagsInputProps
  extends Omit<
    ComponentProps<"div">,
    "value" | "defaultValue" | "onInvalid" | "children"
  > {
  /**
   * Enable adding tags via paste (split by `delimiter`).
   * @default false
   */
  addOnPaste?: boolean;
  /**
   * Enable adding tags on Tab key.
   * @default false
   */
  addOnTab?: boolean;
  /**
   * Imperative handle for programmatic access
   * (`focus`, `clear`, `add`, `edit`, `getValue`).
   */
  apiRef?: Ref<TagsInputApi>;
  /**
   * Behavior when the input loses focus.
   * - `"add"`: commit current input as a new tag
   * - `"clear"`: clear the input
   */
  blurBehavior?: "add" | "clear";
  /**
   * Children, or a render function receiving the current value.
   */
  children?: ReactNode | ((context: { value: string[] }) => ReactNode);
  /** Initial array of tag values when uncontrolled. */
  defaultValue?: string[];
  /**
   * Character used to split pasted text into multiple tags.
   * @default ","
   */
  delimiter?: string;
  /** @default false */
  disabled?: boolean;
  /** Convert a tag value to its display string. */
  displayValue?: (value: string) => string;
  /**
   * Allow editing existing tags.
   * @default false
   */
  editable?: boolean;
  id?: string;
  /**
   * Wrap focus from last to first tag and vice versa.
   * @default false
   */
  loop?: boolean;
  /**
   * Max number of tags allowed.
   * @default Number.POSITIVE_INFINITY
   */
  max?: number;
  /** Form field name for the hidden input. */
  name?: string;
  /** Fired when a tag fails validation or is a duplicate. */
  onInvalid?: (value: string) => void;
  /** Validate a tag before it's added. Return `false` to reject. */
  onValidate?: (value: string) => boolean;
  /** Callback fired when the tag values change. */
  onValueChange?: (value: string[]) => void;
  /**
   * Where tag chips render relative to the input — controls which arrow keys
   * enter / exit the tag list from the input.
   * - `"inline"`: chips share a row with the input; `ArrowLeft` enters tags, `ArrowRight` exits
   * - `"below"`: chips render on a separate row below; `ArrowDown` enters, `ArrowUp` exits
   * @default "inline"
   */
  placement?: TagsPlacement;
  /** @default false */
  readOnly?: boolean;
  render?: useRender.RenderProp<ComponentProps<"div">>;
  /** @default false */
  required?: boolean;
  /** Controlled array of tag values. */
  value?: string[];
}

export function TagsInput(props: TagsInputProps) {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    onValidate,
    onInvalid,
    displayValue = (v) => v.toString(),
    addOnPaste = false,
    addOnTab = false,
    disabled = false,
    editable = false,
    loop = false,
    blurBehavior,
    delimiter = ",",
    max = Number.POSITIVE_INFINITY,
    placement = "inline",
    readOnly = false,
    required = false,
    name,
    children,
    apiRef,
    id: idProp,
    className,
    render,
    ref,
    onBlur,
    ...rootProps
  } = props;

  const reactId = useId();
  const autoInputId = useId();
  const autoLabelId = useId();
  const id = idProp ?? reactId;
  const inputId = autoInputId;
  const labelId = autoLabelId;
  const [hasLabel, setHasLabel] = useState(false);

  const collectionRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const disabledIndicesRef = useLazyRef<Set<number>>(() => new Set());
  const composedRef = useComposedRefs(ref, collectionRef as Ref<HTMLElement>);

  // Store — single source of truth for volatile state.
  const store = useLazyRef(() =>
    createStore({
      editingIndex: null,
      highlightedIndex: null,
      isInvalidInput: false,
      value: valueProp ?? defaultValue ?? [],
    })
  ).current;

  // Sync controlled `value` prop into the store (one-way).
  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined && store.getState().value !== valueProp) {
      store.setState("value", valueProp);
    }
  }, [valueProp, store]);

  // Latest props/callbacks via a ref — keeps handlers stable without
  // sacrificing fresh reads inside them.
  const propsRef = useAsRef({
    addOnPaste,
    blurBehavior,
    delimiter,
    disabled,
    displayValue,
    editable,
    isControlled: valueProp !== undefined,
    loop,
    max,
    onInvalid,
    onValidate,
    onValueChange,
    placement,
    readOnly,
  });

  // kept: identity stability — used as dep of useImperativeHandle below
  const setValue = useCallbackRef((next: string[]) => {
    const { isControlled, onValueChange: handler } = propsRef.current;
    if (!isControlled) store.setState("value", next);
    handler?.(next);
  });

  const setHighlightedIndex = (index: number | null) =>
    store.setState("highlightedIndex", index);
  const setEditingIndex = (index: number | null) =>
    store.setState("editingIndex", index);
  const onResetInvalid = () => store.setState("isInvalidInput", false);

  // kept: identity stability — used as dep of useImperativeHandle below
  const onItemAdd = useCallbackRef(
    (textValue: string, options?: { viaPaste?: boolean }) => {
      const p = propsRef.current;
      if (p.disabled || p.readOnly) return false;
      const currentValue = store.getState().value;

      if (p.addOnPaste && options?.viaPaste) {
        const splitValues = textValue
          .split(p.delimiter)
          .map((v) => v.trim())
          .filter(Boolean);

        if (currentValue.length + splitValues.length > p.max) {
          p.onInvalid?.(textValue);
          return false;
        }
        for (const v of splitValues) {
          if (currentValue.includes(v)) p.onInvalid?.(v);
        }
        const dedup = [
          ...new Set(splitValues.filter((v) => !currentValue.includes(v))),
        ];
        const validValues = dedup.filter(
          (v) => !p.onValidate || p.onValidate(v)
        );
        if (validValues.length === 0) return false;

        setValue([...currentValue, ...validValues]);
        return true;
      }

      if (currentValue.length >= p.max) {
        p.onInvalid?.(textValue);
        return false;
      }

      const trimmed = textValue.trim();

      if (p.onValidate && !p.onValidate(trimmed)) {
        store.setState("isInvalidInput", true);
        p.onInvalid?.(trimmed);
        return false;
      }

      // Duplicates are rejected — return false so the caller preserves the
      // user's input (so they can fix it) and the invalid indicator shows.
      if (currentValue.includes(trimmed)) {
        store.setState("isInvalidInput", true);
        p.onInvalid?.(trimmed);
        return false;
      }

      setValue([...currentValue, trimmed]);
      store.setState("highlightedIndex", null);
      store.setState("editingIndex", null);
      store.setState("isInvalidInput", false);
      return true;
    }
  );

  const onItemUpdate = (index: number, newTextValue: string) => {
    const p = propsRef.current;
    if (p.disabled || p.readOnly || index === -1) return;
    const currentValue = store.getState().value;
    const trimmed = newTextValue.trim();
    const exists = currentValue.some((v, i) => i !== index && v === trimmed);

    if (exists) {
      store.setState("isInvalidInput", true);
      p.onInvalid?.(trimmed);
      return;
    }
    if (p.onValidate && !p.onValidate(trimmed)) {
      store.setState("isInvalidInput", true);
      p.onInvalid?.(trimmed);
      return;
    }

    const next = [...currentValue];
    next[index] = p.displayValue(trimmed);
    setValue(next);
    store.setState("highlightedIndex", index);
    store.setState("editingIndex", null);
    store.setState("isInvalidInput", false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const onItemRemove = (index: number) => {
    const p = propsRef.current;
    if (p.disabled || p.readOnly || index === -1) return;
    const currentValue = store.getState().value;
    const next = [...currentValue];
    next.splice(index, 1);
    setValue(next);
    store.setState("highlightedIndex", null);
    store.setState("editingIndex", null);
    inputRef.current?.focus();
  };

  const onItemLeave = () => {
    store.setState("highlightedIndex", null);
    store.setState("editingIndex", null);
    inputRef.current?.focus();
  };

  const onInputKeydown = (event: ReactKeyboardEvent) => {
    const p = propsRef.current;
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;

    const { highlightedIndex, editingIndex, value } = store.getState();

    const isArrowLeft = event.key === "ArrowLeft";
    const isArrowRight = event.key === "ArrowRight";

    if (target.value && target.selectionStart !== 0) {
      store.setState("highlightedIndex", null);
      store.setState("editingIndex", null);
      return;
    }

    function findNextEnabled(
      current: number | null,
      direction: "next" | "prev"
    ): number | null {
      const enabled = getEnabledIndices(
        value.length,
        disabledIndicesRef.current
      );
      if (enabled.length === 0) return null;
      if (current === null) {
        return direction === "prev"
          ? (enabled.at(-1) ?? null)
          : (enabled[0] ?? null);
      }
      const pos = enabled.indexOf(current);
      if (direction === "next") {
        if (pos >= enabled.length - 1) {
          return p.loop ? (enabled[0] ?? null) : null;
        }
        return enabled[pos + 1] ?? null;
      }
      if (pos <= 0) {
        return p.loop ? (enabled.at(-1) ?? null) : null;
      }
      return enabled[pos - 1] ?? null;
    }

    switch (event.key) {
      case "Delete":
      case "Backspace": {
        if (target.selectionStart !== 0 || target.selectionEnd !== 0) break;
        if (highlightedIndex !== null) {
          const nextIdx = findNextEnabled(highlightedIndex, "prev");
          onItemRemove(highlightedIndex);
          store.setState("highlightedIndex", nextIdx);
          event.preventDefault();
        } else if (event.key === "Backspace" && value.length > 0) {
          store.setState("highlightedIndex", findNextEnabled(null, "prev"));
          event.preventDefault();
        }
        break;
      }
      case "Enter": {
        if (highlightedIndex !== null && p.editable && !p.disabled) {
          store.setState("editingIndex", highlightedIndex);
          event.preventDefault();
        }
        break;
      }
      case "ArrowLeft":
      case "ArrowRight": {
        // Inline placement: Left enters tag list from the input, Right exits
        // back to the input. Below placement: these keys only navigate
        // between existing highlighted tags — input entry/exit goes via Up/Down.
        if (
          p.placement === "inline" &&
          target.selectionStart === 0 &&
          isArrowLeft &&
          highlightedIndex === null &&
          value.length > 0
        ) {
          store.setState("highlightedIndex", findNextEnabled(null, "prev"));
          event.preventDefault();
        } else if (highlightedIndex !== null) {
          const nextIdx = findNextEnabled(
            highlightedIndex,
            isArrowLeft ? "prev" : "next"
          );
          if (nextIdx !== null) {
            store.setState("highlightedIndex", nextIdx);
            event.preventDefault();
          } else if (p.placement === "inline" && isArrowRight) {
            store.setState("highlightedIndex", null);
            requestAnimationFrame(() => target.setSelectionRange(0, 0));
          }
        }
        break;
      }
      case "ArrowDown": {
        // Below placement: enter tag list from input.
        if (
          p.placement === "below" &&
          highlightedIndex === null &&
          value.length > 0
        ) {
          store.setState("highlightedIndex", findNextEnabled(null, "next"));
          event.preventDefault();
        }
        break;
      }
      case "ArrowUp": {
        // Below placement: exit tag list back to input.
        if (p.placement === "below" && highlightedIndex !== null) {
          store.setState("highlightedIndex", null);
          requestAnimationFrame(() => target.setSelectionRange(0, 0));
          event.preventDefault();
        }
        break;
      }
      case "Home": {
        if (highlightedIndex !== null) {
          store.setState("highlightedIndex", findNextEnabled(null, "next"));
          event.preventDefault();
        }
        break;
      }
      case "End": {
        if (highlightedIndex !== null) {
          store.setState("highlightedIndex", findNextEnabled(null, "prev"));
          event.preventDefault();
        }
        break;
      }
      case "Escape": {
        if (highlightedIndex !== null) {
          store.setState("highlightedIndex", null);
        }
        if (editingIndex !== null) store.setState("editingIndex", null);
        requestAnimationFrame(() => target.setSelectionRange(0, 0));
        break;
      }
      default:
        break;
    }
  };

  const handleBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (
      event.relatedTarget !== inputRef.current &&
      !collectionRef.current?.contains(event.relatedTarget)
    ) {
      requestAnimationFrame(() => store.setState("highlightedIndex", null));
    }
  };

  const configValue: ConfigContextValue = {
    addOnPaste,
    addOnTab,
    blurBehavior,
    collectionRef,
    delimiter,
    disabled,
    disabledIndicesRef,
    displayValue,
    editable,
    hasLabel,
    id,
    inputId,
    inputRef,
    labelId,
    loop,
    max,
    onInputKeydown,
    onItemAdd,
    onItemLeave,
    onItemRemove,
    onItemUpdate,
    onResetInvalid,
    onValueChange: setValue,
    placement,
    readOnly,
    setEditingIndex,
    setHasLabel,
    setHighlightedIndex,
  };

  useImperativeHandle(
    apiRef,
    () => ({
      add: (v: string) => onItemAdd(v),
      clear: () => {
        setValue([]);
        inputRef.current?.focus();
      },
      edit: (index: number) => {
        const p = propsRef.current;
        const currentValue = store.getState().value;
        if (
          !p.editable ||
          p.disabled ||
          p.readOnly ||
          index < 0 ||
          index >= currentValue.length ||
          disabledIndicesRef.current?.has(index)
        ) {
          return;
        }
        store.setState("editingIndex", index);
      },
      focus: () => inputRef.current?.focus(),
      getValue: () => store.getState().value,
    }),
    [disabledIndicesRef, onItemAdd, propsRef, setValue, store]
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
          control={collectionRef.current}
          disabled={disabled}
          name={name}
          required={required}
        />
      )}
    </>
  );

  return (
    <StoreContext.Provider value={store}>
      <ConfigContext.Provider value={configValue}>
        <TagsInputRoot
          className={className}
          composedRef={composedRef as Ref<HTMLDivElement>}
          disabled={disabled}
          id={id}
          onBlur={onBlur}
          onRootBlur={handleBlur}
          readOnly={readOnly}
          render={render}
          rootProps={rootProps}
        >
          {renderedChildren}
        </TagsInputRoot>
      </ConfigContext.Provider>
    </StoreContext.Provider>
  );
}

// Split subscriber so the root element re-renders on invalid-flip (rare),
// but the parent `TagsInput` component stays out of the store's notify path.
interface TagsInputRootProps {
  children: ReactNode;
  className: string | undefined;
  composedRef: Ref<HTMLDivElement>;
  disabled: boolean;
  id: string;
  onBlur: ComponentProps<"div">["onBlur"];
  onRootBlur: (event: ReactFocusEvent<HTMLDivElement>) => void;
  readOnly: boolean;
  render: useRender.RenderProp<ComponentProps<"div">> | undefined;
  rootProps: Omit<
    ComponentProps<"div">,
    | "apiRef"
    | "children"
    | "className"
    | "defaultValue"
    | "id"
    | "onBlur"
    | "onInvalid"
    | "ref"
    | "render"
    | "value"
  >;
}

function TagsInputRoot({
  children,
  className,
  composedRef,
  disabled,
  id,
  onBlur,
  onRootBlur,
  readOnly,
  render,
  rootProps,
}: TagsInputRootProps) {
  const isInvalidInput = useStore((s) => s.isInvalidInput);
  return useRender({
    props: {
      "data-disabled": disabled ? "" : undefined,
      "data-invalid": isInvalidInput ? "" : undefined,
      "data-readonly": readOnly ? "" : undefined,
      "data-slot": "tags-input",
      ...mergeProps<"div">(
        {
          children,
          className: cn("flex w-full flex-col gap-1.5", className),
          id,
          onBlur: onRootBlur,
          ref: composedRef,
        },
        { onBlur, ...rootProps }
      ),
    },
    render: render ?? <div />,
  });
}

// Wraps a function-as-children render prop so only this subscriber re-renders
// when `value` changes.
function RenderPropChildren({
  children,
}: {
  children: (context: { value: string[] }) => ReactNode;
}) {
  const value = useStore((s) => s.value);
  return <>{children({ value })}</>;
}

// Hidden form input — reads value from the store so the root doesn't need to
// re-render on every value change just to ship the form payload.
function HiddenFormInput({
  control,
  disabled,
  name,
  required,
}: {
  control: HTMLElement | null;
  disabled: boolean;
  name: string;
  required: boolean;
}) {
  const value = useStore((s) => s.value);
  return (
    <VisuallyHiddenInput
      control={control}
      disabled={disabled}
      name={name}
      required={required}
      value={value}
    />
  );
}

export interface TagsInputLabelProps extends ComponentProps<"label"> {
  render?: useRender.RenderProp<ComponentProps<"label">>;
}

export function TagsInputLabel({
  render,
  className,
  ...props
}: TagsInputLabelProps) {
  const cfg = useConfig("TagsInputLabel");
  const { setHasLabel } = cfg;
  useEffect(() => {
    setHasLabel(true);
    return () => setHasLabel(false);
  }, [setHasLabel]);
  return useRender({
    props: {
      "data-slot": "tags-input-label",
      ...mergeProps<"label">(
        {
          className: cn(
            "peer-disabled:disabled-state font-medium text-sm leading-none peer-disabled:cursor-not-allowed",
            className
          ),
          htmlFor: cfg.inputId,
          id: cfg.labelId,
        },
        props
      ),
    },
    // biome-ignore lint/a11y/noLabelWithoutControl: htmlFor is set via mergeProps below
    render: render ?? <label />,
  });
}

export interface TagsInputListProps extends ComponentProps<"div"> {
  render?: useRender.RenderProp<ComponentProps<"div">>;
}

export function TagsInputList({
  className,
  render,
  onClick,
  onMouseDown,
  ...props
}: TagsInputListProps) {
  const cfg = useConfig("TagsInputList");

  const isEmptySlot = (target: HTMLElement, current: HTMLElement) =>
    current.contains(target) &&
    !target.hasAttribute(DATA_ITEM_ATTR) &&
    target.tagName !== "INPUT";

  const handleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (
      isEmptySlot(target, event.currentTarget) &&
      document.activeElement !== cfg.inputRef.current
    ) {
      cfg.inputRef.current?.focus();
    }
  };

  const handleMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (isEmptySlot(target, event.currentTarget)) event.preventDefault();
  };

  return useRender({
    props: {
      "data-disabled": cfg.disabled ? "" : undefined,
      "data-readonly": cfg.readOnly ? "" : undefined,
      "data-slot": "tags-input-list",
      ...mergeProps<"div">(
        {
          className: cn(
            inputShellBase,
            inputShellState,
            // Layout & Size — flex-wrap chips + inner input.
            "min-h-field-md flex-wrap items-center gap-1 px-inset-1",
            "sm:min-h-field-sm",
            "has-disabled:disabled-state",
            // Diceui `[data-invalid]` marker — mirror the aria-invalid border
            // + ring contract for parity with native invalid state.
            "has-[[data-invalid]]:border-destructive",
            "focus-within:has-[[data-invalid]]:ring-destructive",
            "has-[[data-invalid]]:shadow-none has-[[data-invalid]]:before:shadow-none",
            className
          ),
          onClick: handleClick,
          onMouseDown: handleMouseDown,
        },
        { onClick, onMouseDown, ...props }
      ),
    },
    render: render ?? <div />,
  });
}

export interface TagsInputInputProps extends ComponentProps<"input"> {
  render?: useRender.RenderProp<ComponentProps<"input">>;
}

export function TagsInputInput(props: TagsInputInputProps) {
  const {
    autoFocus,
    className,
    render,
    ref,
    onBlur,
    onChange,
    onKeyDown,
    onPaste,
    ...inputProps
  } = props;
  const cfg = useConfig("TagsInputInput");
  const isInvalidInput = useStore((s) => s.isInvalidInput);
  const composedRef = useComposedRefs(ref, cfg.inputRef);

  const onAdd = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.defaultPrevented) return;
    const val = event.currentTarget.value;
    if (!val) return;
    const added = cfg.onItemAdd(val);
    if (added) {
      event.currentTarget.value = "";
      cfg.setHighlightedIndex(null);
    }
    event.preventDefault();
  };

  useEffect(() => {
    if (!autoFocus) return;
    const raf = requestAnimationFrame(() => cfg.inputRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [autoFocus, cfg.inputRef]);

  const handleBlur = (event: ReactFocusEvent<HTMLInputElement>) => {
    if (cfg.readOnly) return;
    if (cfg.blurBehavior === "add") {
      const v = event.target.value;
      if (v) {
        const added = cfg.onItemAdd(v);
        if (added) event.target.value = "";
      }
    }
    if (cfg.blurBehavior === "clear") event.target.value = "";
  };

  const handleChange = (event: ReactChangeEvent<HTMLInputElement>) => {
    if (cfg.readOnly) return;
    // Clear stale invalid state the moment the user edits the input again.
    cfg.onResetInvalid();
    const target = event.target;
    if (target.value.slice(-1) === cfg.delimiter) {
      const v = target.value.slice(0, -1);
      target.value = "";
      if (v) {
        cfg.onItemAdd(v);
        cfg.setHighlightedIndex(null);
      }
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (cfg.readOnly) return;
    if (event.key === "Enter") onAdd(event);
    if (event.key === "Tab" && cfg.addOnTab) onAdd(event);
    cfg.onInputKeydown(event);
    if (event.key.length === 1) cfg.setHighlightedIndex(null);
  };

  const handlePaste = (event: ReactClipboardEvent<HTMLInputElement>) => {
    if (cfg.readOnly) return;
    if (!cfg.addOnPaste) return;
    event.preventDefault();
    const v = event.clipboardData.getData("text");
    cfg.onItemAdd(v, { viaPaste: true });
    cfg.setHighlightedIndex(null);
  };

  return useRender({
    props: {
      "data-invalid": isInvalidInput ? "" : undefined,
      "data-slot": "tags-input-input",
      ...mergeProps<"input">(
        {
          autoCapitalize: "off",
          autoComplete: "off",
          autoCorrect: "off",
          autoFocus,
          id: cfg.inputId,
          spellCheck: false,
          type: "text",
          ...(cfg.hasLabel
            ? { "aria-labelledby": cfg.labelId }
            : inputProps.placeholder && !inputProps["aria-label"]
              ? { "aria-label": inputProps.placeholder }
              : {}),
          "aria-invalid": isInvalidInput || undefined,
          "aria-readonly": cfg.readOnly,
          className: cn(
            // Padding compensates for ambient context so visual offset to the
            // input text stays ~8px regardless of neighbors:
            //   ps-1   = 8px nominal − 4px list `gap-1` (chip precedes)
            //   first:ps-2 = full 8px when input is the sole child (no gap)
            //   pe-1.5 = 8px nominal − 3px list `px-inset-1` (right side)
            "disabled:disabled-state h-field-md min-w-12 flex-1 bg-transparent ps-1 pe-1.5 leading-field-md outline-none placeholder:text-muted-foreground first:ps-2 disabled:cursor-not-allowed sm:h-field-sm sm:leading-field-sm",
            className
          ),
          disabled: cfg.disabled,
          onBlur: handleBlur,
          onChange: handleChange,
          onKeyDown: handleKeyDown,
          onPaste: handlePaste,
          readOnly: cfg.readOnly,
          ref: composedRef,
        },
        { onBlur, onChange, onKeyDown, onPaste, ...inputProps }
      ),
    },
    render: render ?? <input />,
  });
}

export interface TagsInputItemProps
  extends Omit<ComponentProps<"div">, "children"> {
  /**
   * Custom content.
   *
   * **Replaces the default composition** of `<TagsInputItemText />` +
   * `<TagsInputItemDelete />`. If you pass children, include these primitives
   * yourself when you want them to render. Example:
   *
   * ```tsx
   * <TagsInputItem index={i} value={tag}>
   *   <IconLeading />
   *   <TagsInputItemText />
   *   <TagsInputItemDelete />
   * </TagsInputItem>
   * ```
   *
   * Leave undefined for the default text + delete composition.
   */
  children?: ReactNode;
  disabled?: boolean;
  /**
   * Position of this tag within the current value array. Required so the item
   * can subscribe to highlight/edit state in O(1) — pass the map index:
   * `value.map((v, i) => <TagsInputItem index={i} value={v} key={v} />)`.
   */
  index: number;
  render?: useRender.RenderProp<ComponentProps<"div">>;
  value: string;
}

export function TagsInputItem(props: TagsInputItemProps) {
  const {
    value,
    index,
    disabled,
    className,
    children,
    render,
    ref,
    onClick,
    onDoubleClick,
    onPointerDown,
    onPointerUp,
    onPointerMove,
    onPointerLeave,
    ...itemProps
  } = props;
  const cfg = useConfig("TagsInputItem");
  const pointerTypeRef = useRef<ReactPointerEvent["pointerType"]>("touch");
  const id = useId();
  const textId = `${id}text`;

  // Slice subscriptions — only this item re-renders when its own slice flips.
  // O(1) because `index` is passed in from the caller's `value.map((v, i) => ...)`.
  const isHighlighted = useStore((s) => s.highlightedIndex === index);
  const isEditing = useStore((s) => s.editingIndex === index);

  const itemDisabled = !!disabled || cfg.disabled;

  // Register per-item disabled state for keyboard-nav skip (ref-based, safe
  // under portals).
  useEffect(() => {
    const set = cfg.disabledIndicesRef.current;
    if (!set) return;
    if (disabled) set.add(index);
    else set.delete(index);
    return () => {
      set.delete(index);
    };
  }, [cfg.disabledIndicesRef, disabled, index]);

  const onItemSelect = () => {
    cfg.setHighlightedIndex(index);
    cfg.inputRef.current?.focus();
  };

  const itemCtx: TagsInputItemContextValue = {
    disabled: itemDisabled,
    id,
    index,
    textId,
    value,
  };

  const handleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (!isEditing && pointerTypeRef.current !== "mouse") onItemSelect();
  };

  const handleDoubleClick = () => {
    if (cfg.editable && !itemDisabled) {
      cfg.setEditingIndex(index);
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointerTypeRef.current = event.pointerType;
  };

  const handlePointerUp = () => {
    if (pointerTypeRef.current === "mouse") onItemSelect();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointerTypeRef.current = event.pointerType;
    if (disabled) {
      cfg.onItemLeave();
      return;
    }
    // Skip the focus() call when the item is already focused to avoid
    // redundant focus churn on every pixel of mouse movement.
    if (
      pointerTypeRef.current === "mouse" &&
      document.activeElement !== event.currentTarget
    ) {
      event.currentTarget.focus({ preventScroll: true });
    }
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget === document.activeElement) cfg.onItemLeave();
  };

  // Allocate the default composition only when the consumer doesn't provide
  // their own children.
  const resolvedChildren = children ?? (
    <>
      <TagsInputItemText />
      <TagsInputItemDelete />
    </>
  );

  const element = useRender({
    props: {
      [DATA_ITEM_ATTR]: "",
      "data-disabled": itemDisabled ? "" : undefined,
      "data-editable": cfg.editable ? "" : undefined,
      "data-editing": isEditing ? "" : undefined,
      "data-highlighted": isHighlighted ? "" : undefined,
      "data-readonly": cfg.readOnly ? "" : undefined,
      "data-slot": "tags-input-item",
      "data-state": isHighlighted ? "active" : "inactive",
      ...mergeProps<"div">(
        {
          "aria-current": isHighlighted,
          "aria-disabled": itemDisabled || undefined,
          "aria-labelledby": textId,
          children: resolvedChildren,
          className: cn(
            // Layout & Size — explicit height so chip size is consistent regardless of container.
            //
            // NOTE: the inline-padding uses arbitrary-value syntax because tailwind-merge
            // groups `pe-*` / `pr-*` with its variant siblings (`data-editing:pe-*`,
            // `data-readonly:pe-*`) and collapses the base class in some cases, resulting
            // in symmetric 8/8 padding at runtime. Arbitrary-value classes are unique
            // utility names that the merger cannot conflate. Do not "simplify" these.
            //
            // Asymmetric padding (trailing-icon optical balance): 8px start, 4px end.
            "inline-flex h-7 max-w-[calc(100%-8px)] items-center gap-1 [padding-block:0] [padding-inline-end:4px] [padding-inline-start:8px]",
            // When no delete button is rendered (editing / read-only), restore symmetric end padding.
            "data-editing:[padding-inline-end:8px] data-readonly:[padding-inline-end:8px]",
            // Shape & Border
            "rounded-inset-md bg-accent outline-none",
            // Typography
            "font-medium text-accent-foreground text-sm leading-none",
            // States
            "data-disabled:disabled-state data-disabled:cursor-not-allowed",
            "data-editable:select-none",
            "data-editing:bg-transparent data-editing:ring-1 data-editing:ring-ring",
            "data-highlighted:not-data-editing:bg-primary data-highlighted:not-data-editing:text-primary-foreground",
            // Child selectors
            "[&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
            // Responsive
            "sm:h-6 sm:text-xs/(--text-xs--line-height)",
            className
          ),
          id,
          onClick: handleClick,
          onDoubleClick: handleDoubleClick,
          onPointerDown: handlePointerDown,
          onPointerLeave: handlePointerLeave,
          onPointerMove: handlePointerMove,
          onPointerUp: handlePointerUp,
          ref,
        },
        {
          onClick,
          onDoubleClick,
          onPointerDown,
          onPointerLeave,
          onPointerMove,
          onPointerUp,
          ...itemProps,
        }
      ),
    },
    render: render ?? <div />,
  });

  return (
    <TagsInputItemContext.Provider value={itemCtx}>
      {element}
    </TagsInputItemContext.Provider>
  );
}

export interface TagsInputItemTextProps extends ComponentProps<"span"> {
  render?: useRender.RenderProp<ComponentProps<"span">>;
}

export function TagsInputItemText(props: TagsInputItemTextProps) {
  const { render, className, children, ...rest } = props;
  const cfg = useConfig("TagsInputItemText");
  const itemCtx = useItemContext("TagsInputItemText");
  const isEditing = useStore((s) => s.editingIndex === itemCtx.index);
  const isEditableNow = isEditing && cfg.editable && !itemCtx.disabled;
  const displayValue = cfg.displayValue(itemCtx.value);

  const element = useRender({
    props: {
      "data-slot": "tags-input-item-text",
      ...mergeProps<"span">(
        {
          children: children ?? displayValue,
          className: cn("truncate", className),
          id: itemCtx.textId,
        },
        rest
      ),
    },
    render: render ?? <span />,
  });

  if (isEditableNow) return <TagsInputEditableItemText />;
  return element;
}

function TagsInputEditableItemText() {
  const cfg = useConfig("TagsInputItemText");
  const itemCtx = useItemContext("TagsInputItemText");
  const displayValue = cfg.displayValue(itemCtx.value);
  const [editValue, setEditValue] = useState(displayValue);

  const onBlur = () => {
    setEditValue(displayValue);
    cfg.setEditingIndex(null);
  };

  const onChange = (event: ReactChangeEvent<HTMLInputElement>) => {
    setEditValue(event.target.value);
  };

  const onFocus = (event: ReactFocusEvent<HTMLInputElement>) => {
    event.target.select();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      cfg.onItemUpdate(itemCtx.index, editValue);
    } else if (event.key === "Escape") {
      setEditValue(displayValue);
      cfg.setEditingIndex(null);
      cfg.setHighlightedIndex(itemCtx.index);
      cfg.inputRef.current?.focus();
    }
    event.stopPropagation();
  };

  // `field-sizing: content` (CSS, Baseline 2025) auto-sizes the input to its
  // content — replaces the previous direct DOM style.width manipulation.
  const style = {
    background: "inherit",
    border: "none",
    color: "inherit",
    fieldSizing: "content",
    font: "inherit",
    minWidth: "1ch",
    outline: "none",
    padding: 0,
  } as CSSProperties;

  return (
    <input
      aria-describedby={itemCtx.textId}
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      autoFocus
      data-slot="tags-input-item-text"
      onBlur={onBlur}
      onChange={onChange}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      spellCheck={false}
      style={style}
      type="text"
      value={editValue}
    />
  );
}

export interface TagsInputItemDeleteProps extends ComponentProps<"button"> {
  render?: useRender.RenderProp<ComponentProps<"button">>;
}

export function TagsInputItemDelete(props: TagsInputItemDeleteProps) {
  const { render, className, children, ref, onClick, ...rest } = props;
  const cfg = useConfig("TagsInputItemDelete");
  const itemCtx = useItemContext("TagsInputItemDelete");
  const isHighlighted = useStore((s) => s.highlightedIndex === itemCtx.index);
  const isEditing = useStore((s) => s.editingIndex === itemCtx.index);
  const disabled = itemCtx.disabled || cfg.disabled;

  const handleClick = () => {
    if (disabled) return;
    cfg.onItemRemove(itemCtx.index);
  };

  // Short-circuit useRender's work when the button wouldn't render anyway.
  const enabled = !(isEditing || cfg.readOnly);

  return useRender({
    enabled,
    props: {
      "data-disabled": disabled ? "" : undefined,
      "data-slot": "tags-input-item-delete",
      "data-state": isHighlighted ? "active" : "inactive",
      ...mergeProps<"button">(
        {
          "aria-controls": itemCtx.id,
          "aria-current": isHighlighted,
          "aria-label": "Remove",
          "aria-labelledby": itemCtx.textId,
          children: children ?? <XIcon />,
          className: cn(
            "inline-flex shrink-0 cursor-pointer items-center border-0 bg-transparent p-0 opacity-80 outline-none",
            "hover:opacity-100",
            "[&_svg:not([class*='size-'])]:size-3.5 sm:[&_svg:not([class*='size-'])]:size-3",
            className
          ),
          onClick: handleClick,
          ref,
          // Not tab-focusable: reachable via arrow-key navigation or mouse.
          // Disabled buttons are skipped by browsers regardless of tabIndex.
          tabIndex: -1,
          type: "button",
        },
        { onClick, ...rest }
      ),
    },
    render: render ?? <button type="button" />,
  });
}

export interface TagsInputClearProps extends ComponentProps<"button"> {
  /** Always render, even when the value is empty (for animation). */
  forceMount?: boolean;
  render?: useRender.RenderProp<ComponentProps<"button">>;
}

export function TagsInputClear(props: TagsInputClearProps) {
  const { forceMount, render, className, children, onClick, ...rest } = props;
  const cfg = useConfig("TagsInputClear");
  const hasValue = useStore((s) => s.value.length > 0);

  const handleClick = () => {
    if (cfg.disabled) return;
    cfg.onValueChange([]);
    cfg.inputRef.current?.focus();
  };

  // Short-circuit useRender's work when the button wouldn't render anyway.
  const enabled = forceMount || hasValue;

  return useRender({
    enabled,
    props: {
      "data-disabled": cfg.disabled ? "" : undefined,
      "data-slot": "tags-input-clear",
      "data-state": hasValue ? "visible" : "invisible",
      ...mergeProps<"button">(
        {
          "aria-disabled": cfg.disabled,
          children,
          className: cn(
            "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md px-1.5 text-muted-foreground opacity-80 outline-none",
            "hover:opacity-100",
            "[&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
            className
          ),
          onClick: handleClick,
          type: "button",
        },
        { onClick, ...rest }
      ),
    },
    render: render ?? <button type="button" />,
  });
}
