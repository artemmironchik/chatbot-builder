"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import { StarIcon } from "lucide-react";
import {
  type AriaRole,
  type ComponentProps,
  type CSSProperties,
  createContext,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { triggerIconsStatic } from "~/ui/config/interaction";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { FieldSize, Orientation } from "~/ui/lib/ui-types";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ratingVariants = cva("flex text-primary outline-none", {
  compoundVariants: [
    // Horizontal rating: clamp container height to form-control scale so it
    // aligns with sibling inputs/labels/errors in form grids.
    { class: "h-field-sm", orientation: "horizontal", size: "sm" },
    { class: "h-field-md", orientation: "horizontal", size: "default" },
    { class: "h-field-lg", orientation: "horizontal", size: "lg" },
  ],
  defaultVariants: {
    orientation: "horizontal",
    size: "default",
  },
  variants: {
    orientation: {
      horizontal: "flex-row items-center",
      vertical: "flex-col items-start",
    },
    size: {
      default: "gap-1",
      lg: "gap-1.5",
      sm: "gap-0.5",
    },
  },
});

const ratingItemVariants = cva(
  cn(
    // Layout & Size — icon-sized button; SVG fills via size-full
    "inline-flex items-center justify-center",
    // Shape & Border
    "rounded outline-none",
    // Transitions
    "transition-colors",
    // Focus state
    "focus-visible:focus-ring",
    // Disabled state
    "disabled:disabled-state",
    // Trigger icon — static (no pointer events, no shrink) + fill states
    triggerIconsStatic,
    "[&_svg]:size-full [&_svg]:transition-colors [&_svg]:duration-200",
    "data-[state=empty]:[&_svg]:fill-transparent data-[state=full]:[&_svg]:fill-current data-[state=partial]:[&_svg]:fill-(--partial-fill)"
  ),
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        default: "size-5",
        lg: "size-6",
        sm: "size-4",
      },
    },
  }
);

type ActivationMode = "automatic" | "manual";
type Step = 0.5 | 1;
type DataState = "full" | "partial" | "empty";
type FocusIntent = "first" | "last" | "prev" | "next";

type RootElement = HTMLDivElement;
type ItemElement = HTMLButtonElement;

const ROOT_NAME = "Rating";
const ITEM_NAME = "RatingItem";

const ENTRY_FOCUS = "ratingFocusGroup.onEntryFocus";
const EVENT_OPTIONS = { bubbles: false, cancelable: true };

function getItemId(id: string, value: number) {
  return `${id}-item-${value}`;
}

function getPartialFillGradientId(id: string, step: Step) {
  return `partial-fill-gradient-${id}-${step}`;
}

const MAP_KEY_TO_FOCUS_INTENT: Record<string, FocusIntent> = {
  ArrowDown: "next",
  ArrowLeft: "prev",
  ArrowRight: "next",
  ArrowUp: "prev",
  End: "last",
  Home: "first",
};

function getFocusIntent(
  event: ReactKeyboardEvent<ItemElement>,
  orientation?: Orientation
) {
  const key = event.key;
  if (orientation === "horizontal" && ["ArrowUp", "ArrowDown"].includes(key))
    return;
  if (orientation === "vertical" && ["ArrowLeft", "ArrowRight"].includes(key))
    return;
  return MAP_KEY_TO_FOCUS_INTENT[key];
}

function focusFirst(
  candidates: RefObject<ItemElement | null>[],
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

interface StoreState {
  hoveredValue: number | null;
  value: number;
}

interface Store {
  getState: () => StoreState;
  notify: () => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
}

const StoreContext = createContext<Store | null>(null);

function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export function useRating<T>(
  selector: (state: StoreState) => T,
  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(`\`useRating\` must be used within \`${ROOT_NAME}\``);
  }

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
interface ItemData {
  disabled: boolean;
  id: string;
  ref: RefObject<ItemElement | null>;
  value: number;
}

interface RatingContextValue {
  activationMode: ActivationMode;
  clearable: boolean;
  disabled: boolean;
  getAutoIndex: (instanceId: string) => number;
  max: number;
  orientation: Orientation;
  readOnly: boolean;
  rootId: string;
  size: FieldSize;
  step: Step;
}

const RatingContext = createContext<RatingContextValue | null>(null);

function useRatingContext(consumerName: string) {
  const context = useContext(RatingContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

interface FocusContextValue {
  getItems: () => ItemData[];
  onFocusableItemAdd: () => void;
  onFocusableItemRemove: () => void;
  onItemFocus: (tabStopId: string) => void;
  onItemRegister: (item: ItemData) => void;
  onItemShiftTab: () => void;
  onItemUnregister: (id: string) => void;
  tabStopId: string | null;
}

const FocusContext = createContext<FocusContextValue | null>(null);

function useFocusContext(consumerName: string) {
  const context = useContext(FocusContext);
  if (!context) {
    throw new Error(
      `\`${consumerName}\` must be used within \`FocusProvider\``
    );
  }
  return context;
}

export interface RatingProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  activationMode?: ActivationMode;
  clearable?: boolean;
  defaultValue?: number;
  disabled?: boolean;
  max?: number;
  name?: string;
  onHover?: (value: number | null) => void;
  onValueChange?: (value: number) => void;
  orientation?: Orientation;
  readOnly?: boolean;
  required?: boolean;
  size?: FieldSize;
  step?: Step;
  value?: number;
}

export function Rating(props: RatingProps) {
  const {
    value: valueProp,
    defaultValue = 0,
    onValueChange,
    onHover,
    onFocus: onFocusProp,
    onBlur: onBlurProp,
    onMouseDown: onMouseDownProp,
    orientation = "horizontal",
    activationMode = "automatic",
    size = "default",
    max = 5,
    step = 1,
    clearable = false,
    render,
    disabled = false,
    readOnly = false,
    required = false,
    className,
    id,
    name,
    ref,
    ...rootProps
  } = props;

  const instanceId = useId();
  const rootId = id ?? instanceId;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    hoveredValue: null,
    value: valueProp ?? defaultValue,
  }));

  const propsRef = useAsRef({
    onBlur: onBlurProp,
    onFocus: onFocusProp,
    onHover,
    onMouseDown: onMouseDownProp,
    onValueChange,
    step,
  });

  // kept: interior-mutability boundary (custom store with stable identity)
  const store = useMemo<Store>(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;

        if (key === "value" && typeof value === "number") {
          stateRef.current.value = value;
          propsRef.current.onValueChange?.(value);
        } else if (key === "hoveredValue") {
          stateRef.current.hoveredValue = value as number | null;
          propsRef.current.onHover?.(value as number | null);
        } else {
          stateRef.current[key] = value;
        }

        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef, propsRef]
  );

  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined) {
      store.setState("value", valueProp);
    }
  }, [valueProp]);

  const value = useRating((state) => state.value, store);

  const [formTrigger, setFormTrigger] = useState<RootElement | null>(null);
  const composedRef = useComposedRefs(ref, (node) => setFormTrigger(node));
  const isFormControl = formTrigger ? !!formTrigger.closest("form") : true;

  const [tabStopId, setTabStopId] = useState<string | null>(null);
  const [isTabbingBackOut, setIsTabbingBackOut] = useState(false);
  const [focusableItemCount, setFocusableItemCount] = useState(0);
  const isClickFocusRef = useRef(false);
  const itemsRef = useRef<Map<string, ItemData>>(new Map());

  const autoIndexMapRef = useRef(new Map<string, number>());
  const nextAutoIndexRef = useRef(0);

  function getAutoIndex(instanceId: string) {
    const existingIndex = autoIndexMapRef.current.get(instanceId);
    if (existingIndex !== undefined) {
      return existingIndex;
    }

    const newIndex = nextAutoIndexRef.current++;
    autoIndexMapRef.current.set(instanceId, newIndex);
    return newIndex;
  }

  function onItemFocus(tabStopId: string) {
    setTabStopId(tabStopId);
  }

  function onItemShiftTab() {
    setIsTabbingBackOut(true);
  }

  function onFocusableItemAdd() {
    setFocusableItemCount((prevCount) => prevCount + 1);
  }

  function onFocusableItemRemove() {
    setFocusableItemCount((prevCount) => prevCount - 1);
  }

  function onItemRegister(item: ItemData) {
    itemsRef.current.set(item.id, item);
  }

  function onItemUnregister(id: string) {
    itemsRef.current.delete(id);
  }

  function getItems() {
    return Array.from(itemsRef.current.values())
      .filter((item) => item.ref.current)
      .sort((a, b) => {
        const elementA = a.ref.current;
        const elementB = b.ref.current;
        if (!(elementA && elementB)) return 0;
        const position = elementA.compareDocumentPosition(elementB);
        if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
          return -1;
        }
        if (position & Node.DOCUMENT_POSITION_PRECEDING) {
          return 1;
        }
        return 0;
      });
  }

  function onBlur(event: ReactFocusEvent<RootElement>) {
    propsRef.current.onBlur?.(event);
    if (event.defaultPrevented) return;

    setIsTabbingBackOut(false);
  }

  function onFocus(event: ReactFocusEvent<RootElement>) {
    propsRef.current.onFocus?.(event);
    if (event.defaultPrevented) return;

    const isKeyboardFocus = !isClickFocusRef.current;
    if (
      event.target === event.currentTarget &&
      isKeyboardFocus &&
      !isTabbingBackOut
    ) {
      const entryFocusEvent = new CustomEvent(ENTRY_FOCUS, EVENT_OPTIONS);
      event.currentTarget.dispatchEvent(entryFocusEvent);

      if (!entryFocusEvent.defaultPrevented) {
        const items = Array.from(itemsRef.current.values()).filter(
          (item) => !item.disabled
        );
        // For half-step ratings, find the item that represents the selected value
        // by looking for the ceiling value (e.g., 3.5 → find item with value 4)
        const selectedItem =
          propsRef.current.step < 1
            ? items.find((item) => item.value === Math.ceil(value))
            : items.find((item) => item.value === value);
        const currentItem = items.find((item) => item.id === tabStopId);

        const candidateItems = [selectedItem, currentItem, ...items].filter(
          Boolean
        ) as ItemData[];
        const candidateRefs = candidateItems.map((item) => item.ref);
        focusFirst(candidateRefs, false);
      }
    }
    isClickFocusRef.current = false;
  }

  function onMouseDown(event: ReactMouseEvent<RootElement>) {
    propsRef.current.onMouseDown?.(event);

    if (event.defaultPrevented) return;

    isClickFocusRef.current = true;
  }

  const contextValue: RatingContextValue = {
    activationMode,
    clearable,
    disabled,
    getAutoIndex,
    max,
    orientation,
    readOnly,
    rootId,
    size,
    step,
  };

  const focusContextValue: FocusContextValue = {
    getItems,
    onFocusableItemAdd,
    onFocusableItemRemove,
    onItemFocus,
    onItemRegister,
    onItemShiftTab,
    onItemUnregister,
    tabStopId,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-orientation": orientation,
        className: cn(ratingVariants({ orientation, size }), className),
        id: rootId,
        onBlur,
        onFocus,
        onMouseDown,
        ref: composedRef,
        role: "radiogroup" as AriaRole,
        tabIndex: isTabbingBackOut || focusableItemCount === 0 ? -1 : 0,
      },
      rootProps
    ),
    render,
    state: {
      orientation,
      slot: "rating",
      ...(disabled && { disabled: "" }),
      ...(readOnly && { readonly: "" }),
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <RatingContext.Provider value={contextValue}>
        <FocusContext.Provider value={focusContextValue}>
          {element}
          <svg height="0" style={{ position: "absolute" }} width="0">
            <defs>
              <linearGradient id={getPartialFillGradientId(rootId, step)}>
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="transparent" />
              </linearGradient>
            </defs>
          </svg>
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
        </FocusContext.Provider>
      </RatingContext.Provider>
    </StoreContext.Provider>
  );
}

interface RatingItemProps
  extends Omit<
    ComponentProps<"button"> & useRender.ComponentProps<"button">,
    "children"
  > {
  children?: ReactNode | ((dataState: DataState) => ReactNode);
  index?: number;
}

export function RatingItem(props: RatingItemProps) {
  const {
    index,
    render,
    onClick: onClickProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    onMouseDown: onMouseDownProp,
    onMouseEnter: onMouseEnterProp,
    onMouseMove: onMouseMoveProp,
    onMouseLeave: onMouseLeaveProp,
    disabled,
    className,
    children,
    style: styleProp,
    ref,
    ...itemProps
  } = props;

  const itemRef = useRef<ItemElement>(null);
  const composedRef = useComposedRefs(ref, itemRef);

  const context = useRatingContext(ITEM_NAME);

  const instanceId = useId();

  const actualIndex =
    index === undefined ? context.getAutoIndex(instanceId) : index;

  const itemValue = actualIndex + 1;
  const store = useStoreContext(ITEM_NAME);
  const focusContext = useFocusContext(ITEM_NAME);
  const value = useRating((state) => state.value);
  const hoveredValue = useRating((state) => state.hoveredValue);
  const clearable = context.clearable;
  const step = context.step;
  const activationMode = context.activationMode;

  const itemId = getItemId(context.rootId, itemValue);
  const isDisabled = context.disabled || !!disabled;
  const isReadOnly = context.readOnly;
  const isTabStop = focusContext.tabStopId === itemId;

  const displayValue = hoveredValue ?? value;
  const isFilled = displayValue >= itemValue;
  const isPartiallyFilled =
    step < 1 && displayValue >= itemValue - step && displayValue < itemValue;
  const isHovered = hoveredValue !== null && hoveredValue < itemValue;

  const isMouseClickRef = useRef(false);

  const propsRef = useAsRef({
    onClick: onClickProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    onMouseDown: onMouseDownProp,
    onMouseEnter: onMouseEnterProp,
    onMouseLeave: onMouseLeaveProp,
    onMouseMove: onMouseMoveProp,
  });

  useIsomorphicLayoutEffect(() => {
    focusContext.onItemRegister({
      disabled: isDisabled,
      id: itemId,
      ref: itemRef,
      value: itemValue,
    });

    if (!isDisabled) {
      focusContext.onFocusableItemAdd();
    }

    return () => {
      focusContext.onItemUnregister(itemId);
      if (!isDisabled) {
        focusContext.onFocusableItemRemove();
      }
    };
  }, [focusContext, itemId, itemValue, isDisabled]);

  function onClick(event: ReactMouseEvent<ItemElement>) {
    propsRef.current.onClick?.(event);
    if (event.defaultPrevented) return;

    if (!(isDisabled || isReadOnly)) {
      let newValue = itemValue;

      if (step < 1) {
        const rect = event.currentTarget.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const isLeftHalf = clickX < rect.width / 2;

        if (isLeftHalf) {
          newValue = itemValue - step;
        }
      }

      if (clearable && value === newValue) {
        newValue = 0;
      }

      store.setState("value", newValue);
    }
  }

  function onFocus(event: ReactFocusEvent<ItemElement>) {
    propsRef.current.onFocus?.(event);
    if (event.defaultPrevented) return;

    focusContext.onItemFocus(itemId);

    const isKeyboardFocus = !isMouseClickRef.current;

    if (
      !(isDisabled || isReadOnly) &&
      activationMode !== "manual" &&
      isKeyboardFocus
    ) {
      // For half-step mode, check if the current value is a half-step that belongs to this item
      // e.g., if value is 3.5 and itemValue is 4, don't change it
      const isHalfStepValue = step < 1 && value === itemValue - step;

      if (!isHalfStepValue) {
        const newValue = clearable && value === itemValue ? 0 : itemValue;
        store.setState("value", newValue);
      }
    }

    isMouseClickRef.current = false;
  }

  function onKeyDown(event: ReactKeyboardEvent<ItemElement>) {
    propsRef.current.onKeyDown?.(event);
    if (event.defaultPrevented) return;

    if (
      (event.key === "Enter" || event.key === " ") &&
      activationMode === "manual"
    ) {
      event.preventDefault();
      if (!(isDisabled || isReadOnly) && itemRef.current) {
        itemRef.current.click();
      }
      return;
    }

    if (event.key === "Tab" && event.shiftKey) {
      focusContext.onItemShiftTab();
      return;
    }

    if (event.target !== event.currentTarget) return;

    const focusIntent = getFocusIntent(event, context.orientation);

    if (focusIntent !== undefined) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
        return;
      event.preventDefault();

      // For half-step mode, increment/decrement by step value instead of jumping to next item
      if (step < 1 && (focusIntent === "prev" || focusIntent === "next")) {
        if (!(isDisabled || isReadOnly)) {
          let newValue = value;

          if (focusIntent === "next") {
            newValue = Math.min(value + step, context.max);
          } else {
            newValue = Math.max(value - step, 0);
          }

          store.setState("value", newValue);

          // Find and focus the item that represents this value
          const items = focusContext
            .getItems()
            .filter((item) => !item.disabled);
          const targetItem = items.find(
            (item) => item.value === Math.ceil(newValue)
          );
          if (targetItem?.ref.current) {
            queueMicrotask(() => targetItem.ref.current?.focus());
          }
        }
        return;
      }

      // For full-step mode or Home/End keys, use the original navigation
      const items = focusContext.getItems().filter((item) => !item.disabled);
      let candidateRefs = items.map((item) => item.ref);

      if (focusIntent === "last") {
        candidateRefs.reverse();
      } else if (focusIntent === "prev" || focusIntent === "next") {
        if (focusIntent === "prev") candidateRefs.reverse();
        const currentIndex = candidateRefs.findIndex(
          (ref) => ref.current === event.currentTarget
        );
        candidateRefs = candidateRefs.slice(currentIndex + 1);
      }

      queueMicrotask(() => focusFirst(candidateRefs));
    }
  }

  function onMouseDown(event: ReactMouseEvent<ItemElement>) {
    propsRef.current.onMouseDown?.(event);
    if (event.defaultPrevented) return;

    isMouseClickRef.current = true;

    if (isDisabled) {
      event.preventDefault();
    } else {
      focusContext.onItemFocus(itemId);
    }
  }

  function onMouseEnter(event: ReactMouseEvent<ItemElement>) {
    propsRef.current.onMouseEnter?.(event);
    if (event.defaultPrevented) return;

    if (!(isDisabled || isReadOnly)) {
      let hoverValue = itemValue;

      if (step < 1) {
        const rect = event.currentTarget.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const isLeftHalf = mouseX < rect.width / 2;

        if (isLeftHalf) {
          hoverValue = itemValue - step;
        }
      }

      store.setState("hoveredValue", hoverValue);
    }
  }

  function onMouseLeave(event: ReactMouseEvent<ItemElement>) {
    propsRef.current.onMouseLeave?.(event);
    if (event.defaultPrevented) return;

    if (!(isDisabled || isReadOnly)) {
      store.setState("hoveredValue", null);
    }
  }

  function onMouseMove(event: ReactMouseEvent<ItemElement>) {
    propsRef.current.onMouseMove?.(event);
    if (event.defaultPrevented) return;

    if (!(isDisabled || isReadOnly) && step < 1) {
      const rect = event.currentTarget.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const isLeftHalf = mouseX < rect.width / 2;

      const hoverValue = isLeftHalf ? itemValue - step : itemValue;

      store.setState("hoveredValue", hoverValue);
    }
  }

  const dataState: DataState = isFilled
    ? "full"
    : isPartiallyFilled
      ? "partial"
      : "empty";

  const resolvedChildren =
    typeof children === "function"
      ? children(dataState)
      : (children ?? <StarIcon />);

  const element = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-checked": isFilled,
        "aria-posinset": itemValue,
        "aria-setsize": context.max,
        children: resolvedChildren,
        className: cn(ratingItemVariants({ size: context.size }), className),
        disabled: isDisabled,
        id: itemId,
        onClick,
        onFocus,
        onKeyDown,
        onMouseDown,
        onMouseEnter,
        onMouseLeave,
        onMouseMove,
        ref: composedRef,
        role: "radio" as AriaRole,
        style: {
          ...styleProp,
          ...(isPartiallyFilled && {
            "--partial-fill": `url(#${getPartialFillGradientId(context.rootId, step)})`,
          }),
        } as CSSProperties,
        tabIndex: isTabStop ? 0 : -1,
        type: "button" as const,
      },
      itemProps
    ),
    render,
    state: {
      slot: "rating-item",
      state: dataState,
      ...(isDisabled && { disabled: "" }),
      ...(isReadOnly && { readonly: "" }),
      ...(isHovered && { hovered: "" }),
    },
  });

  return element;
}
