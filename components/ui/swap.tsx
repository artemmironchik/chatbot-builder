"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  createContext,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

function getDataState(swapped: boolean) {
  return swapped ? "on" : "off";
}

interface StoreState {
  swapped: boolean;
}

interface Store {
  getState: () => StoreState;
  notify: () => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
}

const StoreContext = createContext<Store | null>(null);

export function useSwap<T>(
  selector: (state: StoreState) => T,
  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error("`useSwap` must be used within `Swap`");
  }

  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState())
  );
}
export interface SwapProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  activationMode?: "click" | "hover";
  animation?: "fade" | "rotate" | "flip" | "scale";
  defaultSwapped?: boolean;
  disabled?: boolean;
  onSwappedChange?: (swapped: boolean) => void;
  swapped?: boolean;
}

export function Swap(props: SwapProps) {
  const {
    swapped: swappedProp,
    defaultSwapped,
    onSwappedChange,
    activationMode = "click",
    animation = "fade",
    disabled,
    render,
    className,
    onClick: onClickProp,
    onMouseEnter: onMouseEnterProp,
    onMouseLeave: onMouseLeaveProp,
    onKeyDown: onKeyDownProp,
    ...rootProps
  } = props;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    swapped: swappedProp ?? defaultSwapped ?? false,
  }));

  const propsRef = useAsRef({
    activationMode,
    animation,
    disabled,
    onClick: onClickProp,
    onKeyDown: onKeyDownProp,
    onMouseEnter: onMouseEnterProp,
    onMouseLeave: onMouseLeaveProp,
    onSwappedChange,
  });

  const isClickMode = activationMode === "click";

  // kept: store identity stable for Provider value + useSyncExternalStore subscribe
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

        if (key === "swapped" && typeof value === "boolean") {
          stateRef.current.swapped = value;
          propsRef.current.onSwappedChange?.(value);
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

  const swapped = useSwap((state) => state.swapped, store);

  useIsomorphicLayoutEffect(() => {
    if (swappedProp !== undefined) {
      store.setState("swapped", swappedProp);
    }
  }, [swappedProp]);

  const onToggle = () => {
    if (propsRef.current.disabled) return;

    store.setState("swapped", !store.getState().swapped);
  };

  const onClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    propsRef.current.onClick?.(event);
    if (event.defaultPrevented || propsRef.current.activationMode !== "click")
      return;

    onToggle();
  };

  const onMouseEnter = (event: ReactMouseEvent<HTMLDivElement>) => {
    propsRef.current.onMouseEnter?.(event);
    if (
      event.defaultPrevented ||
      activationMode !== "hover" ||
      propsRef.current.disabled
    )
      return;

    store.setState("swapped", true);
  };

  const onMouseLeave = (event: ReactMouseEvent<HTMLDivElement>) => {
    propsRef.current.onMouseLeave?.(event);
    if (
      event.defaultPrevented ||
      activationMode !== "hover" ||
      propsRef.current.disabled
    )
      return;

    store.setState("swapped", false);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    propsRef.current.onKeyDown?.(event);
    if (
      event.defaultPrevented ||
      propsRef.current.activationMode !== "click" ||
      propsRef.current.disabled
    )
      return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onToggle();
    }
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-disabled": disabled,
        "aria-pressed": isClickMode ? swapped : undefined,
        className: cn(
          "data-disabled:disabled-state relative inline-flex cursor-pointer select-none items-center justify-center data-disabled:cursor-not-allowed",
          className
        ),
        onClick,
        onKeyDown,
        onMouseEnter,
        onMouseLeave,
        role: isClickMode ? "button" : undefined,
        tabIndex: isClickMode && !disabled ? 0 : undefined,
      },
      rootProps
    ),
    render,
    state: {
      animation,
      slot: "swap",
      state: getDataState(swapped),
      ...(disabled && { disabled: "" }),
    },
  });

  return <StoreContext.Provider value={store}>{element}</StoreContext.Provider>;
}

interface SwapOnProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function SwapOn({ render, className, ...props }: SwapOnProps) {
  const swapped = useSwap((state) => state.swapped);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "transition-[opacity,transform,scale,rotate] duration-300 data-[state=off]:absolute data-[state=off]:opacity-0 data-[state=on]:opacity-100 motion-reduce:transition-none",
          "[*[data-animation=rotate]_&]:data-[state=off]:rotate-180 [*[data-animation=rotate]_&]:data-[state=on]:rotate-0 motion-reduce:[*[data-animation=rotate]_&]:data-[state=off]:rotate-0",
          "[*[data-animation=flip]_&]:data-[state=off]:transform-[rotateY(180deg)] [*[data-animation=flip]_&]:data-[state=on]:transform-[rotateY(0deg)] motion-reduce:[*[data-animation=flip]_&]:data-[state=off]:transform-[rotateY(0deg)]",
          "[*[data-animation=scale]_&]:data-[state=off]:scale-0 [*[data-animation=scale]_&]:data-[state=on]:scale-100 motion-reduce:[*[data-animation=scale]_&]:data-[state=off]:scale-100",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "swap-on",
      state: getDataState(swapped),
    },
  });
}

interface SwapOffProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function SwapOff({ render, className, ...props }: SwapOffProps) {
  const swapped = useSwap((state) => state.swapped);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "transition-[opacity,transform,scale,rotate] duration-300 data-[state=on]:absolute data-[state=off]:opacity-100 data-[state=on]:opacity-0 motion-reduce:transition-none",
          "[*[data-animation=rotate]_&]:data-[state=off]:rotate-0 [*[data-animation=rotate]_&]:data-[state=on]:rotate-180 motion-reduce:[*[data-animation=rotate]_&]:data-[state=on]:rotate-0",
          "[*[data-animation=flip]_&]:data-[state=off]:transform-[rotateY(0deg)] [*[data-animation=flip]_&]:data-[state=on]:transform-[rotateY(180deg)] motion-reduce:[*[data-animation=flip]_&]:data-[state=on]:transform-[rotateY(0deg)]",
          "[*[data-animation=scale]_&]:data-[state=off]:scale-100 [*[data-animation=scale]_&]:data-[state=on]:scale-0 motion-reduce:[*[data-animation=scale]_&]:data-[state=on]:scale-100",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "swap-off",
      state: getDataState(swapped),
    },
  });
}
