"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CheckIcon } from "lucide-react";
import {
  type ComponentProps,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Orientation } from "~/ui/lib/ui-types";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

import {
  type ButtonProps,
  CONTENT_NAME,
  type DataState,
  DESCRIPTION_NAME,
  type DivProps,
  FocusContext,
  type FocusContextValue,
  INDICATOR_NAME,
  ITEM_NAME,
  type ItemData,
  LIST_NAME,
  type ListElement,
  type NavigationDirection,
  NEXT_NAME,
  PREV_NAME,
  SEPARATOR_NAME,
  StepperContext,
  type StepperContextValue,
  StepperItemContext,
  type StepperItemContextValue,
  type StepState,
  type Store,
  StoreContext,
  type StoreState,
  TITLE_NAME,
  TRIGGER_NAME,
  type TriggerElement,
  useFocusContext,
  useStepperContext,
  useStepperItemContext,
  useStoreContext,
} from "./types";
import {
  ARROW_KEYS,
  ENTRY_FOCUS,
  EVENT_OPTIONS,
  focusFirst,
  getDataState,
  getFocusIntent,
  getId,
  wrapArray,
} from "./utils";

export function useStepper<T>(selector: (state: StoreState) => T): T {
  const store = useStoreContext("useStepper");

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

export interface StepperProps extends DivProps {
  activationMode?: "automatic" | "manual";
  defaultValue?: string;
  disabled?: boolean;
  loop?: boolean;
  nonInteractive?: boolean;
  onValidate?: (
    value: string,
    direction: NavigationDirection
  ) => boolean | Promise<boolean>;
  onValueAdd?: (value: string) => void;
  onValueChange?: (value: string) => void;
  onValueComplete?: (value: string, completed: boolean) => void;
  onValueRemove?: (value: string) => void;
  orientation?: Orientation;
  value?: string;
}

export function Stepper(props: StepperProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    onValueComplete,
    onValueAdd,
    onValueRemove,
    onValidate,
    orientation = "horizontal",
    activationMode = "automatic",
    render,
    disabled = false,
    nonInteractive = false,
    loop = false,
    className,
    id,
    ...rootProps
  } = props;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    indexMap: new Map(),
    steps: new Map(),
    value: value ?? defaultValue ?? "",
  }));

  const propsRef = useAsRef({
    onValidate,
    onValueAdd,
    onValueChange,
    onValueComplete,
    onValueRemove,
  });

  // kept: useSyncExternalStore store identity stability contract
  const store = useMemo<Store>(
    () => ({
      addStep: (value, completed, disabled) => {
        const newStep: StepState = { completed, disabled, value };
        const steps = stateRef.current.steps;
        const hadStep = steps.has(value);
        steps.set(value, newStep);
        if (!hadStep) {
          stateRef.current.indexMap = new Map();
          let i = 0;
          for (const key of steps.keys()) {
            stateRef.current.indexMap.set(key, i++);
          }
        }
        propsRef.current.onValueAdd?.(value);
        store.notify();
      },
      getState: () => stateRef.current,
      hasValidation: () => !!propsRef.current.onValidate,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      removeStep: (value) => {
        const steps = stateRef.current.steps;
        if (steps.delete(value)) {
          stateRef.current.indexMap = new Map();
          let i = 0;
          for (const key of steps.keys()) {
            stateRef.current.indexMap.set(key, i++);
          }
        }
        propsRef.current.onValueRemove?.(value);
        store.notify();
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;

        if (key === "value" && typeof value === "string") {
          stateRef.current.value = value;
          propsRef.current.onValueChange?.(value);
        } else {
          stateRef.current[key] = value;
        }

        store.notify();
      },
      setStateWithValidation: async (value, direction) => {
        if (!propsRef.current.onValidate) {
          store.setState("value", value);
          return true;
        }

        try {
          const isValid = await propsRef.current.onValidate(value, direction);
          if (isValid) {
            store.setState("value", value);
          }
          return isValid;
        } catch {
          return false;
        }
      },
      setStep: (value, completed, disabled) => {
        const step = stateRef.current.steps.get(value);
        if (step) {
          const updatedStep: StepState = { ...step, completed, disabled };
          stateRef.current.steps.set(value, updatedStep);

          if (completed !== step.completed) {
            propsRef.current.onValueComplete?.(value, completed);
          }

          store.notify();
        }
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef, propsRef]
  );

  useIsomorphicLayoutEffect(() => {
    if (value !== undefined) {
      store.setState("value", value);
    }
  }, [value]);

  const instanceId = useId();
  const rootId = id ?? instanceId;

  const contextValue: StepperContextValue = {
    activationMode,
    disabled,
    loop,
    nonInteractive,
    orientation,
    rootId,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex gap-6",
          orientation === "horizontal" ? "w-full flex-col" : "flex-row",
          className
        ),
        id: rootId,
      },
      rootProps
    ),
    render,
    state: {
      disabled: disabled ? "" : undefined,
      orientation,
      slot: "stepper",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <StepperContext.Provider value={contextValue}>
        {element}
      </StepperContext.Provider>
    </StoreContext.Provider>
  );
}

export function StepperList(props: DivProps) {
  const {
    render,
    onBlur: onBlurProp,
    onFocus: onFocusProp,
    onMouseDown: onMouseDownProp,
    className,
    children,
    ref,
    ...listProps
  } = props;

  const context = useStepperContext(LIST_NAME);
  const orientation = context.orientation;
  const currentValue = useStepper((state) => state.value);

  const propsRef = useAsRef({
    onBlur: onBlurProp,
    onFocus: onFocusProp,
    onMouseDown: onMouseDownProp,
  });

  const [tabStopId, setTabStopId] = useState<string | null>(null);
  const [isTabbingBackOut, setIsTabbingBackOut] = useState(false);
  const [focusableItemCount, setFocusableItemCount] = useState(0);
  const isClickFocusRef = useRef(false);
  const itemsRef = useRef<Map<string, ItemData>>(new Map());
  const listRef = useRef<ListElement>(null);
  const composedRef = useComposedRefs(ref, listRef);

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

  function onBlur(event: ReactFocusEvent<ListElement>) {
    propsRef.current.onBlur?.(event);
    if (event.defaultPrevented) return;

    setIsTabbingBackOut(false);
  }

  function onFocus(event: ReactFocusEvent<ListElement>) {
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
        const selectedItem = currentValue
          ? items.find((item) => item.value === currentValue)
          : undefined;
        const activeItem = items.find((item) => item.active);
        const currentItem = items.find((item) => item.id === tabStopId);

        const candidateItems = [
          selectedItem,
          activeItem,
          currentItem,
          ...items,
        ].filter(Boolean) as ItemData[];
        const candidateRefs = candidateItems.map((item) => item.ref);
        focusFirst(candidateRefs, false);
      }
    }
    isClickFocusRef.current = false;
  }

  function onMouseDown(event: ReactMouseEvent<ListElement>) {
    propsRef.current.onMouseDown?.(event);

    if (event.defaultPrevented) return;

    isClickFocusRef.current = true;
  }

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
        children,
        className: cn(
          "flex outline-none",
          orientation === "horizontal"
            ? "flex-row items-center"
            : "flex-col items-start",
          className
        ),
        onBlur,
        onFocus,
        onMouseDown,
        ref: composedRef,
        role: "tablist",
        tabIndex: isTabbingBackOut || focusableItemCount === 0 ? -1 : 0,
      },
      listProps
    ),
    render,
    state: {
      orientation,
      slot: "stepper-list",
    },
  });

  return (
    <FocusContext.Provider value={focusContextValue}>
      {element}
    </FocusContext.Provider>
  );
}

interface StepperItemProps extends DivProps {
  completed?: boolean;
  disabled?: boolean;
  value: string;
}

export function StepperItem(props: StepperItemProps) {
  const {
    value: itemValue,
    completed = false,
    disabled = false,
    render,
    className,
    children,
    ref,
    ...itemProps
  } = props;

  const context = useStepperContext(ITEM_NAME);
  const store = useStoreContext(ITEM_NAME);
  const orientation = context.orientation;
  const value = useStepper((state) => state.value);

  useIsomorphicLayoutEffect(() => {
    store.addStep(itemValue, completed, disabled);

    return () => {
      store.removeStep(itemValue);
    };
  }, [itemValue, completed, disabled]);

  useIsomorphicLayoutEffect(() => {
    store.setStep(itemValue, completed, disabled);
  }, [itemValue, completed, disabled]);

  const stepState = useStepper((state) => state.steps.get(itemValue));
  const indexMap = useStepper((state) => state.indexMap);
  const dataState = getDataState(value, itemValue, stepState, indexMap);

  const itemContextValue: StepperItemContextValue = {
    stepState,
    value: itemValue,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children,
        className: cn(
          "relative flex not-last:flex-1 items-center",
          orientation === "horizontal" ? "flex-row" : "flex-col",
          className
        ),
        ref,
      },
      itemProps
    ),
    render,
    state: {
      disabled: stepState?.disabled ? "" : undefined,
      orientation,
      slot: "stepper-item",
      state: dataState,
    },
  });

  return (
    <StepperItemContext.Provider value={itemContextValue}>
      {element}
    </StepperItemContext.Provider>
  );
}

export function StepperTrigger(props: ButtonProps) {
  const {
    render,
    onClick: onClickProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    onMouseDown: onMouseDownProp,
    disabled,
    className,
    ref,
    ...triggerProps
  } = props;

  const context = useStepperContext(TRIGGER_NAME);
  const itemContext = useStepperItemContext(TRIGGER_NAME);
  const itemValue = itemContext.value;

  const store = useStoreContext(TRIGGER_NAME);
  const focusContext = useFocusContext(TRIGGER_NAME);
  const value = useStepper((state) => state.value);
  const indexMap = useStepper((state) => state.indexMap);
  const stepState = useStepper((state) => state.steps.get(itemValue));

  const propsRef = useAsRef({
    onClick: onClickProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    onMouseDown: onMouseDownProp,
  });

  const activationMode = context.activationMode;
  const orientation = context.orientation;
  const loop = context.loop;

  const stepIndex = indexMap.get(itemValue) ?? -1;

  const stepPosition = stepIndex + 1;
  const stepCount = indexMap.size;

  const triggerId = getId(context.rootId, "trigger", itemValue);
  const contentId = getId(context.rootId, "content", itemValue);
  const titleId = getId(context.rootId, "title", itemValue);
  const descriptionId = getId(context.rootId, "description", itemValue);

  const isDisabled = disabled || stepState?.disabled || context.disabled;
  const isActive = value === itemValue;
  const isTabStop = focusContext.tabStopId === triggerId;
  const dataState = getDataState(value, itemValue, stepState, indexMap);

  const triggerRef = useRef<TriggerElement>(null);
  const composedRef = useComposedRefs(ref, triggerRef);
  const isArrowKeyPressedRef = useRef(false);
  const isMouseClickRef = useRef(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (ARROW_KEYS.includes(event.key)) {
        isArrowKeyPressedRef.current = true;
      }
    }
    function onKeyUp() {
      isArrowKeyPressedRef.current = false;
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    focusContext.onItemRegister({
      active: isTabStop,
      disabled: !!isDisabled,
      id: triggerId,
      ref: triggerRef,
      value: itemValue,
    });

    if (!isDisabled) {
      focusContext.onFocusableItemAdd();
    }

    return () => {
      focusContext.onItemUnregister(triggerId);
      if (!isDisabled) {
        focusContext.onFocusableItemRemove();
      }
    };
  }, [focusContext, triggerId, itemValue, isTabStop, isDisabled]);

  async function onClick(event: ReactMouseEvent<TriggerElement>) {
    propsRef.current.onClick?.(event);
    if (event.defaultPrevented) return;

    if (!(isDisabled || context.nonInteractive)) {
      const currentStepIndex = indexMap.get(value ?? "") ?? -1;
      const targetStepIndex = indexMap.get(itemValue) ?? -1;
      const direction = targetStepIndex > currentStepIndex ? "next" : "prev";

      await store.setStateWithValidation(itemValue, direction);
    }
  }

  async function onFocus(event: ReactFocusEvent<TriggerElement>) {
    propsRef.current.onFocus?.(event);
    if (event.defaultPrevented) return;

    focusContext.onItemFocus(triggerId);

    const isKeyboardFocus = !isMouseClickRef.current;

    if (
      !(isActive || isDisabled) &&
      activationMode !== "manual" &&
      !context.nonInteractive &&
      isKeyboardFocus
    ) {
      const currentStepIndex = indexMap.get(value || "") ?? -1;
      const targetStepIndex = indexMap.get(itemValue) ?? -1;
      const direction = targetStepIndex > currentStepIndex ? "next" : "prev";

      await store.setStateWithValidation(itemValue, direction);
    }

    isMouseClickRef.current = false;
  }

  async function onKeyDown(event: ReactKeyboardEvent<TriggerElement>) {
    propsRef.current.onKeyDown?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "Enter" && context.nonInteractive) {
      event.preventDefault();
      return;
    }

    if (
      (event.key === "Enter" || event.key === " ") &&
      activationMode === "manual" &&
      !context.nonInteractive
    ) {
      event.preventDefault();
      if (!isDisabled && triggerRef.current) {
        triggerRef.current.click();
      }
      return;
    }

    if (event.key === "Tab" && event.shiftKey) {
      focusContext.onItemShiftTab();
      return;
    }

    if (event.target !== event.currentTarget) return;

    const focusIntent = getFocusIntent(event, orientation);

    if (focusIntent !== undefined) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
        return;
      event.preventDefault();

      const items = focusContext.getItems().filter((item) => !item.disabled);
      let candidateRefs = items.map((item) => item.ref);

      if (focusIntent === "last") {
        candidateRefs.reverse();
      } else if (focusIntent === "prev" || focusIntent === "next") {
        if (focusIntent === "prev") candidateRefs.reverse();
        const currentIndex = candidateRefs.findIndex(
          (ref) => ref.current === event.currentTarget
        );
        candidateRefs = loop
          ? wrapArray(candidateRefs, currentIndex + 1)
          : candidateRefs.slice(currentIndex + 1);
      }

      if (store.hasValidation() && candidateRefs.length > 0) {
        const nextRef = candidateRefs[0];
        const nextElement = nextRef?.current;
        const nextItem = items.find((item) => item.ref.current === nextElement);

        if (nextItem && nextItem.value !== itemValue) {
          const currentStepIndex = indexMap.get(value || "") ?? -1;
          const targetStepIndex = indexMap.get(nextItem.value) ?? -1;
          const direction: NavigationDirection =
            targetStepIndex > currentStepIndex ? "next" : "prev";

          if (direction === "next") {
            const isValid = await store.setStateWithValidation(
              nextItem.value,
              direction
            );
            if (!isValid) return;
          } else {
            store.setState("value", nextItem.value);
          }

          queueMicrotask(() => nextElement?.focus());
          return;
        }
      }

      queueMicrotask(() => focusFirst(candidateRefs));
    }
  }

  function onMouseDown(event: ReactMouseEvent<TriggerElement>) {
    propsRef.current.onMouseDown?.(event);
    if (event.defaultPrevented) return;

    isMouseClickRef.current = true;

    if (isDisabled) {
      event.preventDefault();
    } else {
      focusContext.onItemFocus(triggerId);
    }
  }

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-controls": contentId,
        "aria-current": isActive ? "step" : undefined,
        "aria-describedby": `${titleId} ${descriptionId}`,
        "aria-posinset": stepPosition,
        "aria-selected": isActive,
        "aria-setsize": stepCount,
        className: cn(
          // Layout & Size
          "relative z-10 inline-flex justify-center gap-3",
          orientation === "vertical" ? "items-start" : "items-center",
          // Shape & Border
          "rounded-md",
          "not-has-data-[slot=description]:rounded-full not-has-data-[slot=title]:rounded-full",
          // Typography
          "text-left",
          // Transitions
          "transition-[box-shadow,border-color,opacity]",
          // Focus state
          "focus-visible:focus-ring focus-visible:border-ring",
          // Error state
          "aria-invalid:error-state",
          // Disabled state
          "disabled:disabled-state",
          // Child selectors
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className
        ),
        disabled: isDisabled,
        id: triggerId,
        onClick,
        onFocus,
        onKeyDown,
        onMouseDown,
        ref: composedRef,
        role: "tab",
        tabIndex: isTabStop ? 0 : -1,
        type: "button",
      },
      triggerProps
    ),
    render,
    state: {
      disabled: isDisabled ? "" : undefined,
      slot: "stepper-trigger",
      state: dataState,
    },
  });
}

interface StepperIndicatorProps
  extends Omit<DivProps, "children">,
    Omit<useRender.ComponentProps<"div">, "children"> {
  children?: ReactNode | ((dataState: DataState) => ReactNode);
}

export function StepperIndicator(props: StepperIndicatorProps) {
  const { className, children, render, ref, ...indicatorProps } = props;

  const itemContext = useStepperItemContext(INDICATOR_NAME);

  const value = useStepper((state) => state.value);
  const itemValue = itemContext.value;
  const stepState = useStepper((state) => state.steps.get(itemValue));
  const indexMap = useStepper((state) => state.indexMap);

  const stepPosition = (indexMap.get(itemValue) ?? -1) + 1;

  const dataState = getDataState(value, itemValue, stepState, indexMap);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children:
          typeof children === "function" ? (
            children(dataState)
          ) : children ? (
            children
          ) : dataState === "completed" ? (
            <CheckIcon className="size-4" />
          ) : (
            stepPosition
          ),
        className: cn(
          // Layout & Size
          "flex size-7 shrink-0 items-center justify-center",
          // Shape & Border
          "rounded-full border-2 border-muted bg-background",
          // Typography
          "font-medium text-muted-foreground text-sm",
          // Transitions
          "transition-colors",
          // Active/Completed states
          "data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground",
          "data-[state=completed]:border-primary data-[state=completed]:bg-primary data-[state=completed]:text-primary-foreground",
          className
        ),
        ref,
      },
      indicatorProps
    ),
    render,
    state: {
      slot: "stepper-indicator",
      state: dataState,
    },
  });
}

interface StepperSeparatorProps extends DivProps {
  forceMount?: boolean;
}

export function StepperSeparator(props: StepperSeparatorProps) {
  const {
    className,
    render,
    forceMount = false,
    ref,
    ...separatorProps
  } = props;

  const context = useStepperContext(SEPARATOR_NAME);
  const itemContext = useStepperItemContext(SEPARATOR_NAME);
  const value = useStepper((state) => state.value);
  const indexMap = useStepper((state) => state.indexMap);

  const orientation = context.orientation;

  const stepIndex = indexMap.get(itemContext.value) ?? -1;

  const isLastStep = stepIndex === indexMap.size - 1;

  const dataState = getDataState(
    value,
    itemContext.value,
    itemContext.stepState,
    indexMap,
    "separator"
  );

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-hidden": "true",
        "aria-orientation": orientation,
        className: cn(
          "bg-border transition-colors data-[state=active]:bg-primary data-[state=completed]:bg-primary",
          orientation === "horizontal"
            ? "h-px flex-1"
            : "absolute inset-y-0 top-7 left-3.5 -order-1 w-px -translate-x-1/2",
          className
        ),
        ref,
        role: "separator",
      },
      separatorProps
    ),
    render,
    state: {
      orientation,
      slot: "stepper-separator",
      state: dataState,
    },
  });

  if (isLastStep && !forceMount) return null;

  return element;
}

interface StepperTitleProps
  extends ComponentProps<"span">,
    useRender.ComponentProps<"span"> {}

export function StepperTitle(props: StepperTitleProps) {
  const { className, render, ref, ...titleProps } = props;

  const context = useStepperContext(TITLE_NAME);
  const itemContext = useStepperItemContext(TITLE_NAME);

  const titleId = getId(context.rootId, "title", itemContext.value);

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn("font-medium text-sm", className),
        id: titleId,
        ref,
      },
      titleProps
    ),
    render,
    state: {
      slot: "title",
    },
  });
}

interface StepperDescriptionProps
  extends ComponentProps<"span">,
    useRender.ComponentProps<"span"> {}

export function StepperDescription(props: StepperDescriptionProps) {
  const { className, render, ref, ...descriptionProps } = props;

  const context = useStepperContext(DESCRIPTION_NAME);
  const itemContext = useStepperItemContext(DESCRIPTION_NAME);

  const descriptionId = getId(context.rootId, "description", itemContext.value);

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn("text-muted-foreground text-xs", className),
        id: descriptionId,
        ref,
      },
      descriptionProps
    ),
    render,
    state: {
      slot: "description",
    },
  });
}

interface StepperContentProps extends DivProps {
  forceMount?: boolean;
  value: string;
}

export function StepperContent(props: StepperContentProps) {
  const {
    value: valueProp,
    render,
    forceMount = false,
    ref,
    className,
    ...contentProps
  } = props;

  const context = useStepperContext(CONTENT_NAME);
  const value = useStepper((state) => state.value);

  const contentId = getId(context.rootId, "content", valueProp);
  const triggerId = getId(context.rootId, "trigger", valueProp);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-labelledby": triggerId,
        className: cn("flex-1 outline-none", className),
        id: contentId,
        ref,
        role: "tabpanel",
      },
      contentProps
    ),
    render,
    state: {
      slot: "stepper-content",
    },
  });

  if (valueProp !== value && !forceMount) return null;

  return element;
}

export function StepperPrev(props: ButtonProps) {
  const { render, onClick: onClickProp, disabled, ...prevProps } = props;

  const store = useStoreContext(PREV_NAME);
  const value = useStepper((state) => state.value);
  const steps = useStepper((state) => state.steps);
  const indexMap = useStepper((state) => state.indexMap);

  const propsRef = useAsRef({
    onClick: onClickProp,
  });

  const currentIndex = value ? (indexMap.get(value) ?? -1) : -1;
  const isDisabled = disabled || currentIndex <= 0;

  function onClick(event: ReactMouseEvent<HTMLButtonElement>) {
    propsRef.current.onClick?.(event);
    if (event.defaultPrevented || isDisabled) return;

    const prevIndex = Math.max(currentIndex - 1, 0);
    const stepKeys = Array.from(steps.keys());
    const prevStepValue = stepKeys[prevIndex];

    if (prevStepValue) {
      store.setState("value", prevStepValue);
    }
  }

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        disabled: isDisabled,
        onClick,
        type: "button",
      },
      prevProps
    ),
    render,
    state: {
      slot: "stepper-prev",
    },
  });
}

export function StepperNext(props: ButtonProps) {
  const { render, onClick: onClickProp, disabled, ...nextProps } = props;

  const store = useStoreContext(NEXT_NAME);
  const value = useStepper((state) => state.value);
  const steps = useStepper((state) => state.steps);
  const indexMap = useStepper((state) => state.indexMap);

  const propsRef = useAsRef({
    onClick: onClickProp,
  });

  const currentIndex = value ? (indexMap.get(value) ?? -1) : -1;
  const isDisabled = disabled || currentIndex >= indexMap.size - 1;

  async function onClick(event: ReactMouseEvent<HTMLButtonElement>) {
    propsRef.current.onClick?.(event);
    if (event.defaultPrevented || isDisabled) return;

    const stepKeys = Array.from(steps.keys());
    const nextIndex = Math.min(currentIndex + 1, stepKeys.length - 1);
    const nextStepValue = stepKeys[nextIndex];

    if (nextStepValue) {
      await store.setStateWithValidation(nextStepValue, "next");
    }
  }

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        disabled: isDisabled,
        onClick,
        type: "button",
      },
      nextProps
    ),
    render,
    state: {
      slot: "stepper-next",
    },
  });
}
