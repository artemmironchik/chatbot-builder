"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { PlusIcon, XIcon } from "lucide-react";
import {
  type ChangeEvent,
  Children,
  type ComponentProps,
  createContext,
  type ClipboardEvent as ReactClipboardEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useContext,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import { Button } from "~/ui/button";
import { Input } from "~/ui/input";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Orientation } from "~/ui/lib/ui-types";
import { Textarea } from "~/ui/textarea";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "KeyValue";
const LIST_NAME = "KeyValueList";
const ITEM_NAME = "KeyValueItem";
const KEY_INPUT_NAME = "KeyValueKeyInput";
const VALUE_INPUT_NAME = "KeyValueValueInput";
const REMOVE_NAME = "KeyValueRemove";
const ADD_NAME = "KeyValueAdd";
const ERROR_NAME = "KeyValueError";

type Field = "key" | "value";

interface DivProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

type RootElement = HTMLDivElement;
type KeyInputElement = HTMLInputElement;
type RemoveElement = HTMLButtonElement;
type AddElement = HTMLButtonElement;

function getErrorId(rootId: string, itemId: string, field: Field) {
  return `${rootId}-${itemId}-${field}-error`;
}

function removeQuotes(string: string, shouldStrip: boolean): string {
  if (!shouldStrip) return string;

  const trimmed = string.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

interface Store {
  getState: () => KeyValueState;
  notify: () => void;
  setState: <K extends keyof KeyValueState>(
    key: K,
    value: KeyValueState[K]
  ) => void;
  subscribe: (callback: () => void) => () => void;
}

export function useKeyValueStore<T>(
  selector: (state: KeyValueState) => T,

  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(
      `\`useKeyValueStore\` must be used within \`${ROOT_NAME}\``
    );
  }

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
interface ItemData {
  id: string;
  key: string;
  value: string;
}

interface KeyValueState {
  errors: Record<string, { key?: string; value?: string }>;
  focusedId: string | null;
  value: ItemData[];
}

const StoreContext = createContext<Store | null>(null);

function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

interface KeyValueContextValue {
  allowDuplicateKeys: boolean;
  allowKeySpaces: boolean;
  allowValueNewlines: boolean;
  allowValueSpaces: boolean;
  disabled: boolean;
  enablePaste: boolean;
  keyPlaceholder: string;
  maxItems?: number;
  minItems: number;
  onAdd?: (value: ItemData) => void;
  onKeyValidate?: (key: string, value: ItemData[]) => string | undefined;
  onPaste?: (event: ClipboardEvent, items: ItemData[]) => void;
  onRemove?: (value: ItemData) => void;
  onValueValidate?: (
    value: string,
    key: string,
    items: ItemData[]
  ) => string | undefined;
  readOnly: boolean;
  required: boolean;
  rootId: string;
  stripQuotes: boolean;
  trim: boolean;
  valuePlaceholder: string;
}

const KeyValueContext = createContext<KeyValueContextValue | null>(null);

function useKeyValueContext(consumerName: string) {
  const context = useContext(KeyValueContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface KeyValueProps
  extends Omit<DivProps, "onPaste" | "defaultValue"> {
  allowDuplicateKeys?: boolean;
  allowKeySpaces?: boolean;
  allowValueNewlines?: boolean;
  allowValueSpaces?: boolean;
  defaultValue?: ItemData[];
  disabled?: boolean;
  enablePaste?: boolean;
  id?: string;
  keyPlaceholder?: string;
  maxItems?: number;
  minItems?: number;
  name?: string;
  onAdd?: (value: ItemData) => void;
  onKeyValidate?: (key: string, value: ItemData[]) => string | undefined;
  onPaste?: (event: ClipboardEvent, items: ItemData[]) => void;
  onRemove?: (value: ItemData) => void;
  onValueChange?: (value: ItemData[]) => void;
  onValueValidate?: (
    value: string,
    key: string,
    items: ItemData[]
  ) => string | undefined;
  readOnly?: boolean;
  required?: boolean;
  stripQuotes?: boolean;
  trim?: boolean;
  value?: ItemData[];
  valuePlaceholder?: string;
}

export function KeyValue(props: KeyValueProps) {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    onPaste,
    onAdd,
    onRemove,
    onKeyValidate,
    onValueValidate,
    maxItems,
    minItems = 0,
    keyPlaceholder = "Key",
    valuePlaceholder = "Value",
    allowDuplicateKeys = false,
    allowKeySpaces = true,
    allowValueNewlines = true,
    allowValueSpaces = true,
    enablePaste = true,
    trim = true,
    stripQuotes = true,
    disabled = false,
    readOnly = false,
    required = false,
    className,
    id,
    name,
    ref,
    render,
    ...rootProps
  } = props;

  const instanceId = useId();
  const rootId = id ?? instanceId;

  const [formTrigger, setFormTrigger] = useState<RootElement | null>(null);
  const composedRef = useComposedRefs(ref, (node) => setFormTrigger(node));
  const isFormControl = formTrigger ? !!formTrigger.closest("form") : true;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<KeyValueState>(() => ({
    errors: {},
    focusedId: null,
    value: valueProp ??
      defaultValue ?? [{ id: crypto.randomUUID(), key: "", value: "" }],
  }));
  const propsRef = useAsRef({ onValueChange });

  const store = useMemo<Store>(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setState: (key, val) => {
        if (Object.is(stateRef.current[key], val)) return;

        if (key === "value" && Array.isArray(val)) {
          stateRef.current.value = val as ItemData[];
          propsRef.current.onValueChange?.(val as ItemData[]);
        } else {
          stateRef.current[key] = val;
        }

        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef, propsRef]
  ); // kept: interior-mutability boundary (custom store with stable identity)

  const value = useKeyValueStore((state) => state.value, store);
  const errors = useKeyValueStore((state) => state.errors, store);
  const isInvalid = Object.keys(errors).length > 0;

  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined) {
      store.setState("value", valueProp);
    }
  }, [valueProp]);

  const contextValue: KeyValueContextValue = {
    allowDuplicateKeys,
    allowKeySpaces,
    allowValueNewlines,
    allowValueSpaces,
    disabled,
    enablePaste,
    keyPlaceholder,
    maxItems,
    minItems,
    onAdd,
    onKeyValidate,
    onPaste,
    onRemove,
    onValueValidate,
    readOnly,
    required,
    rootId,
    stripQuotes,
    trim,
    valuePlaceholder,
  };

  return (
    <StoreContext.Provider value={store}>
      <KeyValueContext.Provider value={contextValue}>
        {useRender({
          defaultTagName: "div",
          props: mergeProps<"div">(
            {
              className: cn("flex flex-col gap-2", className),
              id,
              ref: composedRef,
            },
            rootProps
          ),
          render,
          state: {
            disabled: disabled ? "" : undefined,
            invalid: isInvalid ? "" : undefined,
            readonly: readOnly ? "" : undefined,
            slot: "key-value",
          },
        })}
        {isFormControl && (
          <VisuallyHiddenInput
            control={formTrigger}
            disabled={disabled}
            name={name}
            readOnly={readOnly}
            required={required}
            type="hidden"
            value={value}
          />
        )}
      </KeyValueContext.Provider>
    </StoreContext.Provider>
  );
}

interface KeyValueListProps extends DivProps {
  orientation?: Orientation;
}

export function KeyValueList(props: KeyValueListProps) {
  const {
    orientation = "vertical",
    className,
    render,
    children,
    ...listProps
  } = props;

  const value = useKeyValueStore((state) => state.value);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-orientation": orientation,
        children: value.map((item) => {
          const keyValueItemChildren = Children.toArray(children);

          return (
            <KeyValueItemContext.Provider key={item.id} value={item}>
              {keyValueItemChildren}
            </KeyValueItemContext.Provider>
          );
        }),
        className: cn(
          "flex",
          orientation === "vertical" ? "flex-col gap-2" : "flex-row gap-2",
          className
        ),
        role: "list",
      },
      listProps
    ),
    render,
    state: {
      orientation,
      slot: "key-value-list",
    },
  });
}

const KeyValueItemContext = createContext<ItemData | null>(null);

function useKeyValueItemContext(consumerName: string) {
  const context = useContext(KeyValueItemContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${LIST_NAME}\``);
  }
  return context;
}

interface KeyValueItemProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function KeyValueItem(props: KeyValueItemProps) {
  const { className, render, ...itemProps } = props;
  const itemData = useKeyValueItemContext(ITEM_NAME);

  const focusedId = useKeyValueStore((state) => state.focusedId);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("flex items-start gap-2", className),
        role: "listitem",
      },
      itemProps
    ),
    render,
    state: {
      highlighted: focusedId === itemData.id ? "" : undefined,
      slot: "key-value-item",
    },
  });
}

interface KeyValueKeyInputProps extends ComponentProps<"input"> {}

export function KeyValueKeyInput(props: KeyValueKeyInputProps) {
  const {
    onChange: onChangeProp,
    onPaste: onPasteProp,
    disabled,
    readOnly,
    required,
    ...keyInputProps
  } = props;

  const context = useKeyValueContext(KEY_INPUT_NAME);
  const itemData = useKeyValueItemContext(KEY_INPUT_NAME);
  const store = useStoreContext(KEY_INPUT_NAME);
  const errors = useKeyValueStore((state) => state.errors);

  const propsRef = useAsRef({
    onChange: onChangeProp,
    onPaste: onPasteProp,
  });

  const isDisabled = disabled || context.disabled;
  const isReadOnly = readOnly || context.readOnly;
  const isRequired = required || context.required;
  const isInvalid = errors[itemData.id]?.key !== undefined;

  function onChange(event: ChangeEvent<KeyInputElement>) {
    const state = store.getState();
    const newValue = state.value.map((item) => {
      if (item.id !== itemData.id) return item;
      const updated = { ...item, key: event.target.value };
      if (!context.allowKeySpaces) updated.key = updated.key.replace(/ /g, "");
      if (context.trim) updated.key = updated.key.trim();
      return updated;
    });

    store.setState("value", newValue);

    const updatedItemData = newValue.find((item) => item.id === itemData.id);
    if (updatedItemData) {
      const errors: { key?: string; value?: string } = {};

      if (context.onKeyValidate) {
        const keyError = context.onKeyValidate(updatedItemData.key, newValue);
        if (keyError) errors.key = keyError;
      }

      if (!context.allowDuplicateKeys) {
        const duplicateKey = newValue.find(
          (item) =>
            item.id !== updatedItemData.id &&
            item.key === updatedItemData.key &&
            updatedItemData.key !== ""
        );
        if (duplicateKey) {
          errors.key = "Duplicate key";
        }
      }

      if (context.onValueValidate) {
        const valueError = context.onValueValidate(
          updatedItemData.value,
          updatedItemData.key,
          newValue
        );
        if (valueError) errors.value = valueError;
      }

      const newErrorsState = { ...state.errors };
      if (Object.keys(errors).length > 0) {
        newErrorsState[itemData.id] = errors;
      } else {
        delete newErrorsState[itemData.id];
      }
      store.setState("errors", newErrorsState);
    }

    propsRef.current.onChange?.(event);
  }

  function onPaste(event: ReactClipboardEvent<KeyInputElement>) {
    if (!context.enablePaste) return;

    propsRef.current.onPaste?.(event);
    if (event.defaultPrevented) return;

    const content = event.clipboardData.getData("text");
    const lines = content.split(/\r?\n/).filter((line) => line.trim());

    if (lines.length > 1) {
      event.preventDefault();

      const parsed: ItemData[] = [];

      for (const line of lines) {
        let key = "";
        let value = "";

        if (line.includes("=")) {
          const parts = line.split("=");
          key = parts[0]?.trim() ?? "";
          value = removeQuotes(
            parts.slice(1).join("=").trim(),
            context.stripQuotes
          );
        } else if (line.includes(":")) {
          const parts = line.split(":");
          key = parts[0]?.trim() ?? "";
          value = removeQuotes(
            parts.slice(1).join(":").trim(),
            context.stripQuotes
          );
        } else if (/\s{2,}|\t/.test(line)) {
          const parts = line.split(/\s{2,}|\t/);
          key = parts[0]?.trim() ?? "";
          value = removeQuotes(
            parts.slice(1).join(" ").trim(),
            context.stripQuotes
          );
        }

        if (key) {
          parsed.push({ id: crypto.randomUUID(), key, value });
        }
      }

      if (parsed.length > 0) {
        const state = store.getState();
        const currentIndex = state.value.findIndex(
          (item) => item.id === itemData.id
        );

        let newValue: ItemData[];
        if (itemData.key === "" && itemData.value === "") {
          newValue = [
            ...state.value.slice(0, currentIndex),
            ...parsed,
            ...state.value.slice(currentIndex + 1),
          ];
        } else {
          newValue = [
            ...state.value.slice(0, currentIndex + 1),
            ...parsed,
            ...state.value.slice(currentIndex + 1),
          ];
        }

        if (context.maxItems !== undefined) {
          newValue = newValue.slice(0, context.maxItems);
        }

        store.setState("value", newValue);

        if (context.onPaste) {
          context.onPaste(
            event.nativeEvent as unknown as ClipboardEvent,
            parsed
          );
        }
      }
    }
  }

  return (
    <Input
      aria-describedby={
        isInvalid ? getErrorId(context.rootId, itemData.id, "key") : undefined
      }
      aria-invalid={isInvalid}
      aria-label={
        (keyInputProps["aria-label"] ?? keyInputProps["aria-labelledby"])
          ? undefined
          : context.keyPlaceholder
      }
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      data-slot="key-value-key-input"
      disabled={isDisabled}
      placeholder={context.keyPlaceholder}
      readOnly={isReadOnly}
      required={isRequired}
      spellCheck="false"
      {...keyInputProps}
      onChange={onChange}
      onPaste={onPaste}
      value={itemData.key}
    />
  );
}

interface KeyValueValueInputProps
  extends Omit<ComponentProps<"textarea">, "rows"> {
  maxRows?: number;
}

export function KeyValueValueInput(props: KeyValueValueInputProps) {
  const {
    onChange: onChangeProp,
    onKeyDown: onKeyDownProp,
    disabled,
    readOnly,
    required,
    className,
    maxRows = 4,
    style,
    ...valueInputProps
  } = props;

  const context = useKeyValueContext(VALUE_INPUT_NAME);
  const itemData = useKeyValueItemContext(VALUE_INPUT_NAME);
  const store = useStoreContext(VALUE_INPUT_NAME);
  const errors = useKeyValueStore((state) => state.errors);

  const propsRef = useAsRef({
    onChange: onChangeProp,
    onKeyDown: onKeyDownProp,
  });

  const isDisabled = disabled || context.disabled;
  const isReadOnly = readOnly || context.readOnly;
  const isRequired = required || context.required;
  const isInvalid = errors[itemData.id]?.value !== undefined;
  const maxHeight = maxRows ? `calc(${maxRows} * 1.5em + 1rem)` : undefined;

  function onChange(event: ChangeEvent<HTMLTextAreaElement>) {
    propsRef.current.onChange?.(event);

    const state = store.getState();
    const newValue = state.value.map((item) => {
      if (item.id !== itemData.id) return item;
      const updated = { ...item, value: event.target.value };
      if (!context.allowValueSpaces)
        updated.value = updated.value.replace(/ /g, "");
      if (!context.allowValueNewlines)
        updated.value = updated.value.replace(/[\n\r]/g, "");
      if (context.trim) updated.value = updated.value.trim();
      return updated;
    });

    store.setState("value", newValue);

    const updatedItemData = newValue.find((item) => item.id === itemData.id);
    if (updatedItemData) {
      const errors: { key?: string; value?: string } = {};

      if (context.onKeyValidate) {
        const keyError = context.onKeyValidate(updatedItemData.key, newValue);
        if (keyError) errors.key = keyError;
      }

      if (!context.allowDuplicateKeys) {
        const duplicateKey = newValue.find(
          (item) =>
            item.id !== updatedItemData.id &&
            item.key === updatedItemData.key &&
            updatedItemData.key !== ""
        );
        if (duplicateKey) {
          errors.key = "Duplicate key";
        }
      }

      if (context.onValueValidate) {
        const valueError = context.onValueValidate(
          updatedItemData.value,
          updatedItemData.key,
          newValue
        );
        if (valueError) errors.value = valueError;
      }

      const newErrorsState = { ...state.errors };
      if (Object.keys(errors).length > 0) {
        newErrorsState[itemData.id] = errors;
      } else {
        delete newErrorsState[itemData.id];
      }
      store.setState("errors", newErrorsState);
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (!context.allowValueNewlines && event.key === "Enter") {
      event.preventDefault();
    }
    propsRef.current.onKeyDown?.(event);
  }

  return (
    <Textarea
      aria-describedby={
        isInvalid ? getErrorId(context.rootId, itemData.id, "value") : undefined
      }
      aria-invalid={isInvalid}
      aria-label={
        (valueInputProps["aria-label"] ?? valueInputProps["aria-labelledby"])
          ? undefined
          : context.valuePlaceholder
      }
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      data-slot="key-value-value-input"
      disabled={isDisabled}
      placeholder={context.valuePlaceholder}
      readOnly={isReadOnly}
      required={isRequired}
      spellCheck="false"
      {...valueInputProps}
      className={className}
      onChange={onChange}
      onKeyDown={onKeyDown}
      style={{
        ...style,
        ...(maxHeight && { maxHeight }),
      }}
      value={itemData.value}
      variant="compact"
    />
  );
}

interface KeyValueRemoveProps extends ComponentProps<typeof Button> {}

export function KeyValueRemove(props: KeyValueRemoveProps) {
  const { onClick: onClickProp, children, ...removeProps } = props;

  const context = useKeyValueContext(REMOVE_NAME);
  const itemData = useKeyValueItemContext(REMOVE_NAME);
  const store = useStoreContext(REMOVE_NAME);

  const value = useKeyValueStore((state) => state.value);
  const isDisabled = context.disabled || value.length <= context.minItems;

  function onClick(event: ReactMouseEvent<RemoveElement>) {
    const state = store.getState();
    if (state.value.length <= context.minItems) return;

    const itemToRemove = state.value.find((item) => item.id === itemData.id);
    if (!itemToRemove) return;

    const newValue = state.value.filter((item) => item.id !== itemData.id);
    const newErrors = { ...state.errors };
    delete newErrors[itemData.id];

    store.setState("value", newValue);
    store.setState("errors", newErrors);

    context.onRemove?.(itemToRemove);

    if (onClickProp) {
      onClickProp(event as Parameters<typeof onClickProp>[0]);
    }
  }

  return (
    <Button
      data-slot="key-value-remove"
      disabled={isDisabled}
      type="button"
      variant="outline"
      {...removeProps}
      onClick={onClick}
    >
      {children ?? <XIcon />}
    </Button>
  );
}

export function KeyValueAdd(props: ComponentProps<typeof Button>) {
  const { onClick: onClickProp, children, ...addProps } = props;

  const context = useKeyValueContext(ADD_NAME);
  const store = useStoreContext(ADD_NAME);

  const value = useKeyValueStore((state) => state.value);
  const isDisabled =
    context.disabled ||
    (context.maxItems !== undefined && value.length >= context.maxItems);

  function onClick(event: ReactMouseEvent<AddElement>) {
    const state = store.getState();
    if (
      context.maxItems !== undefined &&
      state.value.length >= context.maxItems
    ) {
      return;
    }

    const newItem: ItemData = {
      id: crypto.randomUUID(),
      key: "",
      value: "",
    };

    const newValue = [...state.value, newItem];
    store.setState("value", newValue);
    store.setState("focusedId", newItem.id);

    context.onAdd?.(newItem);

    if (onClickProp) {
      onClickProp(event as Parameters<typeof onClickProp>[0]);
    }
  }

  return (
    <Button
      data-slot="key-value-add"
      disabled={isDisabled}
      type="button"
      variant="outline"
      {...addProps}
      onClick={onClick}
    >
      {children ?? (
        <>
          <PlusIcon />
          Add
        </>
      )}
    </Button>
  );
}

interface KeyValueErrorProps
  extends ComponentProps<"span">,
    useRender.ComponentProps<"span"> {
  field: Field;
}

export function KeyValueError(props: KeyValueErrorProps) {
  const { field, className, render, ...errorProps } = props;

  const context = useKeyValueContext(ERROR_NAME);
  const itemData = useKeyValueItemContext(ERROR_NAME);

  const errors = useKeyValueStore((state) => state.errors);
  const error = errors[itemData.id]?.[field];

  const element = useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        children: error,
        className: cn("font-medium text-destructive text-sm", className),
        id: getErrorId(context.rootId, itemData.id, field),
        role: "alert",
      },
      errorProps
    ),
    render,
    state: {
      slot: "key-value-error",
    },
  });

  if (!error) return null;

  return element;
}
