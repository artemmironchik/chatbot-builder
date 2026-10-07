"use client";

/**
 * Listbox — ported from diceui `@diceui/listbox` (Radix-based) to the project's
 * Base UI stack. Self-contained selection primitive with its own store
 * (useSyncExternalStore) and collection registry — no external primitive lib.
 *
 * Deviations from upstream:
 * - forwardRef → ref-as-prop via Base UI `useRender` + `mergeProps`.
 * - `asChild` → `render` prop (Base UI convention).
 * - `composeEventHandlers` → inline "call user handler first, check
 *   defaultPrevented" composition.
 * - Slot primitive dropped — `useRender` handles polymorphic rendering.
 */

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CheckIcon } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "Listbox";
const ITEM_NAME = "ListboxItem";
const ITEM_INDICATOR_NAME = "ListboxItemIndicator";
const GROUP_NAME = "ListboxGroup";
const GROUP_LABEL_NAME = "ListboxGroupLabel";
const ITEM_SELECT_EVENT = `${ITEM_NAME}.Select.Event`;

const LISTBOX_ERRORS = {
  [ROOT_NAME]: `\`${ROOT_NAME}\` must be used as root component`,
  [ITEM_NAME]: `\`${ITEM_NAME}\` must be within \`${ROOT_NAME}\``,
  [ITEM_INDICATOR_NAME]: `\`${ITEM_INDICATOR_NAME}\` must be within \`${ITEM_NAME}\``,
  [GROUP_NAME]: `\`${GROUP_NAME}\` must be within \`${ROOT_NAME}\``,
  [GROUP_LABEL_NAME]: `\`${GROUP_LABEL_NAME}\` must be within \`${GROUP_NAME}\``,
} as const;

type Orientation = "horizontal" | "vertical" | "mixed";

type Value<Multiple extends boolean = false> = Multiple extends true
  ? string[]
  : string;

type RootElement = HTMLDivElement;
type ItemElement = HTMLDivElement;

interface ListboxState {
  focusedValue: string | null;
  highlightedValue: string | null;
  selectedValues: Set<string>;
}

type StoreListener = () => void;
type StoreStateSelector<T> = (state: ListboxState) => T;

interface ListboxStore {
  getSnapshot: () => ListboxState;
  onClearSelection: () => void;
  onEmit: () => void;
  onHighlightedValueChange: (value: string | null) => void;
  onSelectedStateChange: (value: string, multiple?: boolean) => void;
  onStateChange: <K extends keyof ListboxState>(
    key: K,
    value: ListboxState[K],
    silent?: boolean
  ) => void;
  onSubscribe: (callback: StoreListener) => () => void;
}

function createSelectableStore(
  defaultValue: string | null = null
): ListboxStore {
  const state: ListboxState = {
    focusedValue: null,
    highlightedValue: null,
    selectedValues: defaultValue
      ? new Set<string>([defaultValue])
      : new Set<string>(),
  };

  const listeners = new Set<StoreListener>();

  const store: ListboxStore = {
    getSnapshot() {
      return state;
    },

    onClearSelection() {
      if (state.selectedValues.size > 0) {
        store.onStateChange("selectedValues", new Set<string>());
      }
    },

    onEmit() {
      for (const listener of listeners) {
        listener();
      }
    },

    onHighlightedValueChange(value: string | null) {
      store.onStateChange("highlightedValue", value);
    },

    onSelectedStateChange(value: string, multiple = false) {
      const newSelectedValues = new Set(state.selectedValues);

      if (multiple) {
        if (newSelectedValues.has(value)) {
          newSelectedValues.delete(value);
        } else {
          newSelectedValues.add(value);
        }
      } else if (newSelectedValues.size === 1 && newSelectedValues.has(value)) {
        newSelectedValues.clear();
      } else {
        newSelectedValues.clear();
        newSelectedValues.add(value);
      }

      const hasChanged =
        state.selectedValues.size !== newSelectedValues.size ||
        ![...newSelectedValues].every((v) => state.selectedValues.has(v));

      if (hasChanged) {
        store.onStateChange("selectedValues", newSelectedValues);
      }
    },

    onStateChange<K extends keyof ListboxState>(
      key: K,
      value: ListboxState[K],
      silent = false
    ) {
      if (Object.is(state[key], value)) return;

      state[key] = value;

      if (!silent) {
        queueMicrotask(() => store.onEmit());
      }
    },
    onSubscribe(callback: StoreListener) {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },
  };

  return store;
}

function useListboxState<T>(selector: StoreStateSelector<T>): T {
  const store = useListboxContext(ROOT_NAME).store;

  // kept: useSyncExternalStore subscribe stability contract
  const subscribe = useCallback(
    (callback: StoreListener) => store.onSubscribe(callback),
    [store]
  );

  return useSyncExternalStore(
    subscribe,
    () => selector(store.getSnapshot()),
    () => selector(store.getSnapshot())
  );
}

interface ItemData {
  disabled?: boolean;
  onSelect?: (value: string) => void;
  value: string;
}

interface CollectionItem extends ItemData {
  ref: RefObject<ItemElement | null>;
}

type CollectionItemMap = Map<RefObject<ItemElement | null>, CollectionItem>;

type CollectionGroupMap = Map<string, Set<RefObject<ItemElement | null>>>;

function useCollection() {
  const collectionRef = useRef<RootElement | null>(null);
  const itemMap = useLazyRef<CollectionItemMap>(() => new Map()).current;
  const groupMap = useLazyRef<CollectionGroupMap>(() => new Map()).current;

  const getItems = () => {
    const collectionNode = collectionRef.current;
    if (!collectionNode) return [];

    const items = Array.from(itemMap.values());

    if (items.length === 0) return [];

    return items.sort((a, b) => {
      if (!(a?.ref.current && b?.ref.current)) return 0;
      return a.ref.current.compareDocumentPosition(b.ref.current) &
        Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1;
    });
  };

  // kept: identity-as-cache-key for useIsomorphicLayoutEffect dep in ListboxItem
  const onItemRegister = useCallback(
    (item: CollectionItem, groupId?: string) => {
      itemMap.set(item.ref, item);

      if (groupId) {
        if (!groupMap.has(groupId)) {
          groupMap.set(groupId, new Set());
        }
        groupMap.get(groupId)?.add(item.ref);
      }

      return () => {
        itemMap.delete(item.ref);
        if (groupId) {
          const group = groupMap.get(groupId);
          group?.delete(item.ref);
          if (group?.size === 0) {
            groupMap.delete(groupId);
          }
        }
      };
    },
    [itemMap, groupMap]
  );

  return { collectionRef, getItems, groupMap, itemMap, onItemRegister };
}

function findEnabledItem(
  items: CollectionItem[],
  {
    startingIndex,
    decrement = false,
    loop = false,
  }: { startingIndex: number; decrement?: boolean; loop?: boolean }
): CollectionItem | null {
  const len = items.length;
  let index = startingIndex;

  do {
    index = decrement ? index - 1 : index + 1;

    if (loop) {
      if (index < 0) {
        index = len - 1;
      } else if (index >= len) {
        index = 0;
      }
    } else if (index < 0 || index >= len) {
      return items[decrement ? 0 : len - 1] ?? null;
    }

    const item = items[index];

    if (item && !item.disabled) {
      return item;
    }
  } while (index !== startingIndex);

  return items[startingIndex] ?? null;
}

function getMinItemValue(items: CollectionItem[]): string | null {
  for (const item of items) {
    if (!item.disabled) {
      return item.value;
    }
  }

  return items[0]?.value ?? null;
}

function getMaxItemValue(items: CollectionItem[]): string | null {
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    if (item && !item.disabled) {
      return item.value;
    }
  }

  return items.at(-1)?.value ?? null;
}

function calculateGridLayout(
  items: CollectionItem[],
  orientation: Orientation
): { columnCount: number; rowCount: number } {
  if (orientation !== "mixed" || items.length <= 1) {
    return { columnCount: 1, rowCount: items.length };
  }

  const itemElements = items
    .map((item) => item.ref.current)
    .filter(Boolean) as ItemElement[];

  if (itemElements.length <= 1) {
    return { columnCount: 1, rowCount: items.length };
  }

  const rect1 = itemElements[0]?.getBoundingClientRect();
  const rect2 = itemElements[1]?.getBoundingClientRect();

  if (!(rect1 && rect2)) {
    return { columnCount: 1, rowCount: items.length };
  }

  const sameRow = Math.abs(rect1.top - rect2.top) < 10;
  if (!sameRow) {
    return { columnCount: 1, rowCount: items.length };
  }

  const firstRowY = rect1.top;
  let colCount = 0;

  for (const itemElement of itemElements) {
    const rect = itemElement.getBoundingClientRect();
    if (Math.abs(rect.top - firstRowY) < 10) {
      colCount++;
    } else {
      break;
    }
  }

  const columnCount = Math.max(1, colCount);
  const rowCount = Math.ceil(items.length / columnCount);

  return { columnCount, rowCount };
}

function dispatchDiscreteCustomEvent<E extends CustomEvent>(
  target: EventTarget,
  event: E
) {
  if (target && "dispatchEvent" in target && target.dispatchEvent) {
    target.dispatchEvent(event);
  }
}

interface ListboxContextValue<Multiple extends boolean = boolean> {
  disabled: boolean;
  multiple: Multiple;
  onItemBlur: () => void;
  onItemFocus: (value: string) => void;
  onItemHighlight: (value: string | null) => void;
  onItemRegister: (item: CollectionItem, groupId?: string) => () => void;
  onItemSelect: (value: string, isMultipleEvent?: boolean) => void;
  store: ListboxStore;
}

const ListboxContext = createContext<ListboxContextValue | null>(null);
ListboxContext.displayName = ROOT_NAME;

function useListboxContext(name: keyof typeof LISTBOX_ERRORS) {
  const context = useContext(ListboxContext);
  if (!context) {
    throw new Error(LISTBOX_ERRORS[name]);
  }
  return context;
}

export interface ListboxProps<Multiple extends boolean = false>
  extends Omit<
    ComponentProps<"div"> & useRender.ComponentProps<"div">,
    "defaultValue" | "value" | "onChange"
  > {
  defaultValue?: Value<Multiple>;
  disabled?: boolean;
  loop?: boolean;
  multiple?: Multiple;
  name?: string;
  onValueChange?: (value: Value<Multiple>) => void;
  orientation?: Orientation;
  value?: Value<Multiple>;
  virtual?: boolean;
}

export function Listbox<Multiple extends boolean = false>(
  props: ListboxProps<Multiple>
) {
  const {
    defaultValue,
    value,
    onValueChange,
    disabled = false,
    loop = false,
    multiple = false as Multiple,
    orientation = "vertical",
    name,
    virtual = false,
    render,
    className,
    ref,
    onKeyDown: onKeyDownProp,
    onFocus: onFocusProp,
    onBlur: onBlurProp,
    ...rootProps
  } = props;

  const storeRef = useLazyRef<ListboxStore>(() => {
    const store = createSelectableStore(
      typeof defaultValue === "string" ? defaultValue : null
    );

    if (multiple && Array.isArray(defaultValue) && defaultValue.length) {
      for (const val of defaultValue) {
        if (val) store.onSelectedStateChange(val, true);
      }
    }

    return store;
  });

  const store = storeRef.current;

  useIsomorphicLayoutEffect(() => {
    if (value !== undefined) {
      store.onClearSelection();

      if (multiple && Array.isArray(value)) {
        for (const val of value) {
          if (val) store.onSelectedStateChange(val, true);
        }
      } else if (typeof value === "string" && value) {
        store.onSelectedStateChange(value, false);
      }
    }
  }, [value, multiple, store]);

  const [focusedValue, setFocusedValue] = useState<string | null>(null);

  const { collectionRef, getItems, onItemRegister } = useCollection();

  const isShiftTabRef = useLazyRef(() => false);
  const composedRef = useComposedRefs(collectionRef, ref);

  const isFormControl = collectionRef.current
    ? !!collectionRef.current.closest("form")
    : true;

  const onItemSelect = (itemValue: string, isMultipleEvent = false) => {
    const allItems = getItems();
    const item = allItems.find((i) => i.value === itemValue);

    if (item?.ref.current && item.onSelect) {
      const itemSelectEvent = new CustomEvent(ITEM_SELECT_EVENT, {
        bubbles: true,
      });

      item.ref.current.addEventListener(
        ITEM_SELECT_EVENT,
        () => item.onSelect?.(itemValue),
        { once: true }
      );

      if (item.ref.current instanceof HTMLElement) {
        dispatchDiscreteCustomEvent(item.ref.current, itemSelectEvent);
      }
    }

    if (multiple) {
      if (isMultipleEvent) {
        const currentValues = new Set(
          Array.isArray(value) ? value : value ? [value] : []
        );

        if (currentValues.has(itemValue)) {
          currentValues.delete(itemValue);
        } else {
          currentValues.add(itemValue);
          setFocusedValue(itemValue);
        }

        onValueChange?.([...currentValues] as Value<Multiple>);
      } else {
        onValueChange?.([itemValue] as Value<Multiple>);
        setFocusedValue(itemValue);
      }
    } else if (value === itemValue) {
      onValueChange?.("" as Value<Multiple>);
    } else {
      onValueChange?.(itemValue as Value<Multiple>);
      setFocusedValue(itemValue);
    }

    store.onSelectedStateChange(itemValue, multiple && isMultipleEvent);
  };

  const onItemFocus = (next: string) => {
    store.onStateChange("focusedValue", next);
    setFocusedValue(next);
  };

  const onItemBlur = () => {
    store.onStateChange("focusedValue", null);
  };

  const onItemHighlight = (next: string | null) => {
    store.onHighlightedValueChange(next);
  };

  const focusItemByValue = (next: string) => {
    const allItems = getItems();

    const item = allItems.find((i) => i.value === next);
    if (item?.ref.current && !(virtual || item.disabled)) {
      item.ref.current?.focus();
      store.onStateChange("focusedValue", next);
      setFocusedValue(next);
      store.onHighlightedValueChange(next);
    }
  };

  const onKeyDown = (event: ReactKeyboardEvent<RootElement>) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;

    if (disabled) return;

    if (event.key === "Tab" && event.shiftKey) {
      isShiftTabRef.current = true;

      if (event.target !== event.currentTarget) {
        store.onStateChange("focusedValue", null);

        if (!(event.currentTarget instanceof HTMLElement)) return;
        event.currentTarget.focus();
      }

      setTimeout(() => {
        isShiftTabRef.current = false;
      }, 0);

      return;
    }

    if (event.key === "Tab") return;

    const isVertical = orientation === "vertical" || orientation === "mixed";
    const isHorizontal =
      orientation === "horizontal" || orientation === "mixed";

    const items = getItems().filter((item) => !item.disabled);
    const itemCount = items.length;

    if (itemCount === 0) return;

    const currentFocused = store.getSnapshot().focusedValue;
    const currentIndex = currentFocused
      ? items.findIndex((item) => item.value === currentFocused)
      : -1;

    let nextItem: CollectionItem | null = null;

    const { columnCount, rowCount } = calculateGridLayout(items, orientation);

    switch (event.key) {
      case "Home": {
        const minValue = getMinItemValue(items);
        if (minValue) {
          const minItem = items.find((item) => item.value === minValue) ?? null;
          if (minItem?.ref.current && !virtual) {
            minItem.ref.current?.focus();
            store.onStateChange("focusedValue", minValue);
            setFocusedValue(minValue);
            store.onHighlightedValueChange(minValue);
          }
        }
        event.preventDefault();
        break;
      }

      case "End": {
        const maxValue = getMaxItemValue(items);
        if (maxValue) {
          const maxItem = items.find((item) => item.value === maxValue) ?? null;
          if (maxItem?.ref.current && !virtual) {
            maxItem.ref.current?.focus();
            store.onStateChange("focusedValue", maxValue);
            setFocusedValue(maxValue);
            store.onHighlightedValueChange(maxValue);
          }
        }
        event.preventDefault();
        break;
      }

      case "ArrowUp":
        if (isVertical) {
          if (orientation === "mixed" && columnCount > 1 && currentIndex >= 0) {
            const currentCol = currentIndex % columnCount;
            const targetIndex = currentIndex - columnCount;

            if (targetIndex >= 0) {
              nextItem = items[targetIndex] ?? null;
            } else if (loop) {
              const lastRowItemIndex =
                currentCol + (rowCount - 1) * columnCount;
              const clamped = Math.min(lastRowItemIndex, itemCount - 1);
              nextItem = items[clamped] ?? null;
            }
          } else if (currentIndex >= 0) {
            nextItem = findEnabledItem(items, {
              decrement: true,
              loop,
              startingIndex: currentIndex,
            });
          } else if (items.length > 0) {
            nextItem = items[0] ?? null;
          }
          event.preventDefault();
        }
        break;

      case "ArrowDown":
        if (isVertical) {
          if (orientation === "mixed" && columnCount > 1 && currentIndex >= 0) {
            const currentCol = currentIndex % columnCount;
            const targetIndex = currentIndex + columnCount;

            if (targetIndex < itemCount) {
              nextItem = items[targetIndex] ?? null;
            } else if (loop) {
              nextItem = items[currentCol] ?? null;
            }
          } else if (currentIndex >= 0) {
            nextItem = findEnabledItem(items, {
              loop,
              startingIndex: currentIndex,
            });
          } else if (items.length > 0) {
            nextItem = items[0] ?? null;
          }
          event.preventDefault();
        }
        break;

      case "ArrowLeft":
        if (isHorizontal && currentIndex >= 0) {
          nextItem = findEnabledItem(items, {
            decrement: true,
            loop,
            startingIndex: currentIndex,
          });
          event.preventDefault();
        } else if (isHorizontal && items.length > 0) {
          nextItem = items[0] ?? null;
          event.preventDefault();
        }
        break;

      case "ArrowRight":
        if (isHorizontal && currentIndex >= 0) {
          nextItem = findEnabledItem(items, {
            decrement: false,
            loop,
            startingIndex: currentIndex,
          });
          event.preventDefault();
        } else if (isHorizontal && items.length > 0) {
          nextItem = items[0] ?? null;
          event.preventDefault();
        }
        break;

      case "Enter":
      case " ":
        if (currentFocused) {
          const isMultipleSelectionKey =
            multiple && (multiple === true || event.ctrlKey || event.metaKey);
          onItemSelect(currentFocused, isMultipleSelectionKey);
          setFocusedValue(currentFocused);

          const focusedItem = items.find(
            (item) => item.value === currentFocused
          );
          if (focusedItem?.ref.current instanceof HTMLElement) {
            focusedItem.ref.current.scrollIntoView({
              block: "nearest",
              inline: "nearest",
            });
          }

          event.preventDefault();
        }
        break;

      case "Escape":
        store.onStateChange("focusedValue", null);
        store.onHighlightedValueChange(null);
        event.preventDefault();
        break;

      default:
        return;
    }

    if (nextItem && !virtual && nextItem.ref.current) {
      nextItem.ref.current?.focus();
      store.onStateChange("focusedValue", nextItem.value);
      setFocusedValue(nextItem.value);
      store.onHighlightedValueChange(nextItem.value);
    }
  };

  const onFocus = (event: ReactFocusEvent<RootElement>) => {
    onFocusProp?.(event);
    if (event.defaultPrevented) return;

    if (isShiftTabRef.current) return;

    if (event.target === event.currentTarget) {
      const items = getItems().filter((item) => !item.disabled);

      if (items.length === 0) return;

      if (focusedValue) {
        const lastFocusedItem = items.find(
          (item) => item.value === focusedValue
        );

        if (lastFocusedItem) {
          focusItemByValue(focusedValue);
          return;
        }
      }

      const firstItem = items[0];
      if (firstItem?.ref.current && !virtual) {
        firstItem.ref.current?.focus();
        store.onStateChange("focusedValue", firstItem.value);
        setFocusedValue(firstItem.value);
      }
    }
  };

  const onBlur = (event: ReactFocusEvent<RootElement>) => {
    onBlurProp?.(event);
    if (event.defaultPrevented) return;

    if (
      collectionRef.current &&
      !collectionRef.current.contains(event.relatedTarget)
    ) {
      store.onStateChange("focusedValue", null);
    }
  };

  const contextValue: ListboxContextValue = {
    disabled,
    multiple,
    onItemBlur,
    onItemFocus,
    onItemHighlight,
    onItemRegister,
    onItemSelect,
    store,
  };

  const element = useRender({
    props: {
      "data-disabled": disabled ? "" : undefined,
      "data-orientation": orientation,
      "data-slot": "listbox",
      ...mergeProps<"div">(
        {
          "aria-multiselectable": multiple ? "true" : undefined,
          className: cn(
            "flex gap-2 focus-visible:outline-none",
            orientation === "vertical" &&
              "flex-col *:data-[slot=listbox-group]:flex-col",
            className
          ),
          onBlur,
          onFocus,
          onKeyDown,
          ref: composedRef,
          role: "listbox",
          tabIndex: disabled ? undefined : 0,
        },
        rootProps
      ),
    },
    render: render ?? <div />,
  });

  return (
    <ListboxContext.Provider value={contextValue}>
      {element}
      {isFormControl && (
        <VisuallyHiddenInput
          control={collectionRef.current}
          disabled={disabled}
          name={name}
          type="hidden"
          value={value}
        />
      )}
    </ListboxContext.Provider>
  );
}

interface ListboxGroupContextValue {
  id: string;
  labelId: string;
}

const ListboxGroupContext = createContext<ListboxGroupContextValue | null>(
  null
);
ListboxGroupContext.displayName = GROUP_NAME;

function useListboxGroupContext(name: keyof typeof LISTBOX_ERRORS) {
  const context = useContext(ListboxGroupContext);
  if (!context) {
    throw new Error(LISTBOX_ERRORS[name]);
  }
  return context;
}

export interface ListboxGroupProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function ListboxGroup(props: ListboxGroupProps) {
  const { render, className, ref, ...groupProps } = props;
  const id = useId();
  const labelId = useId();

  const groupContextValue = { id, labelId };

  const element = useRender({
    props: {
      "data-slot": "listbox-group",
      ...mergeProps<"div">(
        {
          "aria-labelledby": labelId,
          className: cn("flex flex-col gap-2", className),
          id,
          ref,
          role: "group",
        },
        groupProps
      ),
    },
    render: render ?? <div />,
  });

  return (
    <ListboxGroupContext.Provider value={groupContextValue}>
      {element}
    </ListboxGroupContext.Provider>
  );
}

export interface ListboxGroupLabelProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function ListboxGroupLabel(props: ListboxGroupLabelProps) {
  const { render, className, ref, ...labelProps } = props;
  const groupContext = useListboxGroupContext(GROUP_LABEL_NAME);

  const element = useRender({
    props: {
      "data-slot": "listbox-group-label",
      ...mergeProps<"div">(
        {
          className: cn(
            "px-2 pt-1 font-medium text-muted-foreground text-sm",
            className
          ),
          id: groupContext.labelId,
          ref,
        },
        labelProps
      ),
    },
    render: render ?? <div />,
  });

  return element;
}

const ListboxItemContext = createContext<{ isSelected: boolean } | null>(null);
ListboxItemContext.displayName = ITEM_NAME;

function useListboxItemContext(name: keyof typeof LISTBOX_ERRORS) {
  const context = useContext(ListboxItemContext);
  if (!context) {
    throw new Error(LISTBOX_ERRORS[name]);
  }
  return context;
}

export interface ListboxItemProps
  extends Omit<
    ComponentProps<"div"> & useRender.ComponentProps<"div">,
    "onSelect"
  > {
  disabled?: boolean;
  onSelect?: (value: string) => void;
  value: string;
}

export function ListboxItem(props: ListboxItemProps) {
  const {
    value,
    disabled = false,
    onSelect,
    render,
    className,
    ref,
    onClick: onClickProp,
    onFocus: onFocusProp,
    onBlur: onBlurProp,
    onKeyDown: onKeyDownProp,
    onPointerLeave: onPointerLeaveProp,
    onPointerMove: onPointerMoveProp,
    ...itemProps
  } = props;

  const context = useListboxContext(ITEM_NAME);
  const groupContext = useContext(ListboxGroupContext);
  const itemRef = useRef<ItemElement>(null);
  const composedRef = useComposedRefs(itemRef, ref);

  const isSelected = useListboxState((state) =>
    state.selectedValues.has(value)
  );
  const isHighlighted = useListboxState(
    (state) => state.highlightedValue === value
  );
  const isDisabled = disabled || context.disabled;

  useIsomorphicLayoutEffect(() => {
    if (value === "") {
      throw new Error(`${ITEM_NAME} value cannot be an empty string`);
    }

    return context.onItemRegister(
      { disabled: isDisabled, onSelect, ref: itemRef, value },
      groupContext?.id
    );
  }, [value, isDisabled, context.onItemRegister, groupContext?.id, onSelect]);

  const onClick = (event: ReactMouseEvent<ItemElement>) => {
    onClickProp?.(event);
    if (event.defaultPrevented) return;

    if (!isDisabled) {
      const isMultipleSelectionKey =
        context.multiple &&
        (context.multiple === true || event.ctrlKey || event.metaKey);

      context.onItemSelect(value, isMultipleSelectionKey);
    }
  };

  const onFocus = (event: ReactFocusEvent<ItemElement>) => {
    onFocusProp?.(event);
    if (event.defaultPrevented) return;

    if (!isDisabled) {
      context.onItemFocus(value);
      context.onItemHighlight(value);
    }
  };

  const onBlur = (event: ReactFocusEvent<ItemElement>) => {
    onBlurProp?.(event);
    if (event.defaultPrevented) return;

    context.onItemBlur();
  };

  const onKeyDown = (event: ReactKeyboardEvent<ItemElement>) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "Tab" && !event.shiftKey) {
      context.onItemBlur();
    }
  };

  const onPointerLeave = (event: ReactPointerEvent<ItemElement>) => {
    onPointerLeaveProp?.(event);
    if (event.defaultPrevented) return;

    context.onItemHighlight(null);
  };

  const onPointerMove = (event: ReactPointerEvent<ItemElement>) => {
    onPointerMoveProp?.(event);
    if (event.defaultPrevented) return;

    if (!isDisabled) {
      context.onItemHighlight(value);
    }
  };

  const itemContextValue = { isSelected };

  const element = useRender({
    props: {
      "data-disabled": isDisabled ? "" : undefined,
      "data-highlighted": isHighlighted ? "" : undefined,
      "data-selected": isSelected ? "" : undefined,
      "data-slot": "listbox-item",
      ...mergeProps<"div">(
        {
          "aria-selected": isSelected,
          className: cn(
            // Layout & Size
            "flex w-full cursor-default select-none items-center justify-between gap-2 p-4",
            // Shape & Border
            "rounded-md outline-hidden ring-1 ring-border",
            // Transitions
            "transition-colors",
            // Highlighted state
            "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
            // Focus state
            "focus-visible:ring-ring",
            // Disabled state
            "data-disabled:disabled-state",
            className
          ),
          onBlur,
          onClick,
          onFocus,
          onKeyDown,
          onPointerLeave,
          onPointerMove,
          ref: composedRef,
          role: "option",
          tabIndex: isDisabled ? undefined : -1,
        },
        itemProps
      ),
    },
    render: render ?? <div />,
  });

  return (
    <ListboxItemContext.Provider value={itemContextValue}>
      {element}
    </ListboxItemContext.Provider>
  );
}

export interface ListboxItemIndicatorProps
  extends ComponentProps<"span">,
    useRender.ComponentProps<"span"> {
  forceMount?: boolean;
}

export function ListboxItemIndicator(props: ListboxItemIndicatorProps) {
  const {
    forceMount = false,
    render,
    children,
    ref,
    ...indicatorProps
  } = props;
  const itemContext = useListboxItemContext(ITEM_INDICATOR_NAME);

  const element = useRender({
    props: {
      "data-slot": "listbox-item-indicator",
      ...mergeProps<"span">(
        {
          "aria-hidden": true,
          children: children ?? <CheckIcon className="size-4" />,
          ref,
        },
        indicatorProps
      ),
    },
    render: render ?? <span />,
  });

  if (!(forceMount || itemContext.isSelected)) return null;

  return element;
}
