"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
} from "lucide-react";
import {
  type ComponentProps,
  type ComponentRef,
  createContext,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useContext,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Orientation } from "~/ui/lib/ui-types";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "CompareSlider";
const BEFORE_NAME = "CompareSliderBefore";
const AFTER_NAME = "CompareSliderAfter";
const LABEL_NAME = "CompareSliderLabel";
const HANDLE_NAME = "CompareSliderHandle";

const PAGE_KEYS = ["PageUp", "PageDown"];
const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

type Interaction = "hover" | "drag";

type RootElement = ComponentRef<typeof CompareSlider>;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

interface StoreState {
  isDragging: boolean;
  value: number;
}

interface Store {
  getState: () => StoreState;
  notify: () => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
}

const StoreContext = createContext<Store | null>(null);

function useStore<T>(
  selector: (state: StoreState) => T,
  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(`\`useStore\` must be used within \`${ROOT_NAME}\``);
  }

  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState())
  );
}

interface CompareSliderContextValue {
  interaction: Interaction;
  orientation: Orientation;
}

const CompareSliderContext = createContext<CompareSliderContextValue | null>(
  null
);

function useCompareSliderContext(consumerName: string) {
  const context = useContext(CompareSliderContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface CompareSliderProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  defaultValue?: number;
  interaction?: Interaction;
  onValueChange?: (value: number) => void;
  orientation?: Orientation;
  step?: number;
  value?: number;
}

export function CompareSlider(props: CompareSliderProps) {
  const {
    value: valueProp,
    defaultValue = 50,
    onValueChange,
    step = 1,
    interaction = "drag",
    orientation = "horizontal",
    className,
    children,
    render,
    ref,
    onPointerMove: onPointerMoveProp,
    onPointerUp: onPointerUpProp,
    onPointerDown: onPointerDownProp,
    onKeyDown: onKeyDownProp,
    ...rootProps
  } = props;

  const stateRef = useLazyRef<StoreState>(() => ({
    isDragging: false,
    value: clamp(valueProp ?? defaultValue, 0, 100),
  }));
  const listenersRef = useLazyRef(() => new Set<() => void>());
  const onValueChangeRef = useAsRef(onValueChange);

  // kept: store identity stable for Provider value + useSyncExternalStore subscribe
  const store = useMemo<Store>(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => {
        if (Object.is(stateRef.current[key], value)) return;
        stateRef.current[key] = value;

        if (key === "value") {
          onValueChangeRef.current?.(value as number);
        }

        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef, onValueChangeRef]
  );

  const rootRef = useRef<RootElement | null>(null);
  const composedRef = useComposedRefs(ref, rootRef);
  const isDraggingRef = useRef(false);

  const propsRef = useAsRef({
    interaction,
    onKeyDown: onKeyDownProp,
    onPointerDown: onPointerDownProp,
    onPointerMove: onPointerMoveProp,
    onPointerUp: onPointerUpProp,
    orientation,
    step,
  });

  const value = useStore((state) => state.value, store);

  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined) {
      store.setState("value", clamp(valueProp, 0, 100));
    }
  }, [valueProp]);

  const onPointerMove = (event: ReactPointerEvent<RootElement>) => {
    if (!isDraggingRef.current && propsRef.current.interaction === "drag") {
      return;
    }
    if (!rootRef.current) return;

    propsRef.current.onPointerMove?.(event);
    if (event.defaultPrevented) return;

    const rootRect = rootRef.current.getBoundingClientRect();
    const isVertical = propsRef.current.orientation === "vertical";
    const position = isVertical
      ? event.clientY - rootRect.top
      : event.clientX - rootRect.left;
    const size = isVertical ? rootRect.height : rootRect.width;
    const percentage = clamp((position / size) * 100, 0, 100);

    store.setState("value", percentage);
  };

  const onPointerDown = (event: ReactPointerEvent<RootElement>) => {
    if (propsRef.current.interaction !== "drag") return;

    propsRef.current.onPointerDown?.(event);
    if (event.defaultPrevented) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    isDraggingRef.current = true;
    store.setState("isDragging", true);
  };

  const onPointerUp = (event: ReactPointerEvent<RootElement>) => {
    if (propsRef.current.interaction !== "drag") return;

    propsRef.current.onPointerUp?.(event);
    if (event.defaultPrevented) return;

    event.currentTarget.releasePointerCapture(event.pointerId);
    isDraggingRef.current = false;
    store.setState("isDragging", false);
  };

  const onKeyDown = (event: ReactKeyboardEvent<RootElement>) => {
    propsRef.current.onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const currentValue = store.getState().value;
    const isVertical = propsRef.current.orientation === "vertical";

    if (event.key === "Home") {
      event.preventDefault();
      store.setState("value", 0);
    } else if (event.key === "End") {
      event.preventDefault();
      store.setState("value", 100);
    } else if (PAGE_KEYS.concat(ARROW_KEYS).includes(event.key)) {
      event.preventDefault();

      const isPageKey = PAGE_KEYS.includes(event.key);
      const isSkipKey =
        isPageKey || (event.shiftKey && ARROW_KEYS.includes(event.key));
      const multiplier = isSkipKey ? 10 : 1;

      let direction = 0;
      if (isVertical) {
        const isDecreaseKey = ["ArrowUp", "PageUp"].includes(event.key);
        direction = isDecreaseKey ? -1 : 1;
      } else {
        const isDecreaseKey = ["ArrowLeft", "PageUp"].includes(event.key);
        direction = isDecreaseKey ? -1 : 1;
      }

      const stepInDirection = propsRef.current.step * multiplier * direction;
      const newValue = clamp(currentValue + stepInDirection, 0, 100);
      store.setState("value", newValue);
    }
  };

  const contextValue: CompareSliderContextValue = {
    interaction,
    orientation,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-orientation": orientation,
        "aria-valuemax": 100,
        "aria-valuemin": 0,
        "aria-valuenow": value,
        children,
        className: cn(
          "relative isolate touch-none select-none overflow-hidden outline-none transition-[box-shadow,border-color] active:brightness-100",
          "focus-visible:focus-ring focus-visible:border-ring",
          orientation === "horizontal" ? "w-full" : "h-full",
          className
        ),
        onKeyDown,
        onPointerCancel: onPointerUp,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        ref: composedRef,
        role: "slider",
        tabIndex: 0,
      },
      rootProps
    ),
    render,
    state: {
      orientation,
      slot: "compare-slider",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <CompareSliderContext.Provider value={contextValue}>
        {element}
      </CompareSliderContext.Provider>
    </StoreContext.Provider>
  );
}

interface CompareSliderBeforeProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  label?: string;
}

export function CompareSliderBefore(props: CompareSliderBeforeProps) {
  const { className, children, style, label, render, ref, ...beforeProps } =
    props;

  const value = useStore((state) => state.value);
  const { orientation } = useCompareSliderContext(BEFORE_NAME);

  const labelId = useId();

  const isVertical = orientation === "vertical";
  const clipPath = isVertical
    ? `inset(${value}% 0 0 0)`
    : `inset(0 0 0 ${value}%)`;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-hidden": label ? undefined : "true",
        "aria-labelledby": label ? labelId : undefined,
        children: (
          <>
            {children}
            {label && (
              <CompareSliderLabel id={labelId} side="before">
                {label}
              </CompareSliderLabel>
            )}
          </>
        ),
        className: cn("absolute inset-0 h-full w-full object-cover", className),
        ref,
        role: "img",
        style: {
          clipPath,
          ...style,
        },
      },
      beforeProps
    ),
    render,
    state: {
      orientation,
      slot: "compare-slider-before",
    },
  });
}

interface CompareSliderAfterProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  label?: string;
}

export function CompareSliderAfter(props: CompareSliderAfterProps) {
  const { className, children, style, label, render, ref, ...afterProps } =
    props;

  const value = useStore((state) => state.value);
  const { orientation } = useCompareSliderContext(AFTER_NAME);

  const labelId = useId();

  const isVertical = orientation === "vertical";
  const clipPath = isVertical
    ? `inset(0 0 ${100 - value}% 0)`
    : `inset(0 ${100 - value}% 0 0)`;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-hidden": label ? undefined : "true",
        "aria-labelledby": label ? labelId : undefined,
        children: (
          <>
            {children}
            {label && (
              <CompareSliderLabel id={labelId} side="after">
                {label}
              </CompareSliderLabel>
            )}
          </>
        ),
        className: cn("absolute inset-0 h-full w-full object-cover", className),
        ref,
        role: "img",
        style: {
          clipPath,
          ...style,
        },
      },
      afterProps
    ),
    render,
    state: {
      orientation,
      slot: "compare-slider-after",
    },
  });
}

interface CompareSliderHandleProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function CompareSliderHandle(props: CompareSliderHandleProps) {
  const { className, children, style, render, ref, ...handleProps } = props;

  const value = useStore((state) => state.value);
  const { interaction, orientation } = useCompareSliderContext(HANDLE_NAME);

  const isVertical = orientation === "vertical";

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-hidden": "true",
        children:
          children ??
          (() => (
            <>
              <div
                className={cn(
                  "absolute bg-background",
                  isVertical
                    ? "top-1/2 h-1 w-full -translate-y-1/2"
                    : "left-1/2 h-full w-1 -translate-x-1/2"
                )}
              />
              {interaction === "drag" && (
                <div className="z-50 flex aspect-square size-11 shrink-0 items-center justify-center rounded-full bg-background p-2 [&_svg]:size-4 [&_svg]:select-none [&_svg]:stroke-3 [&_svg]:text-muted-foreground">
                  {isVertical ? (
                    <div className="flex flex-col items-center">
                      <ChevronUpIcon />
                      <ChevronDownIcon />
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <ChevronLeftIcon />
                      <ChevronRightIcon />
                    </div>
                  )}
                </div>
              )}
            </>
          ))(),
        className: cn(
          "absolute z-50 flex items-center justify-center",
          isVertical
            ? "left-0 h-10 w-full -translate-y-1/2"
            : "top-0 h-full w-10 -translate-x-1/2",
          interaction === "drag" && "cursor-grab active:cursor-grabbing",
          className
        ),
        ref,
        role: "presentation",
        style: {
          [isVertical ? "top" : "left"]: `${value}%`,
          ...style,
        },
      },
      handleProps
    ),
    render,
    state: {
      orientation,
      slot: "compare-slider-handle",
    },
  });
}

interface CompareSliderLabelProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  side?: "before" | "after";
}

export function CompareSliderLabel(props: CompareSliderLabelProps) {
  const { className, children, side, render, ref, ...labelProps } = props;

  const { orientation } = useCompareSliderContext(LABEL_NAME);
  const isVertical = orientation === "vertical";

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children,
        className: cn(
          "absolute z-20 rounded-md border border-border bg-background/90 px-3 py-1.5 font-medium text-sm backdrop-blur-sm",
          isVertical
            ? side === "before"
              ? "top-2 left-2"
              : "bottom-2 left-2"
            : side === "before"
              ? "top-2 left-2"
              : "top-2 right-2",
          className
        ),
        ref,
      },
      labelProps
    ),
    render,
    state: {
      slot: "compare-slider-label",
    },
  });
}
