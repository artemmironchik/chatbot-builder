"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import {
  Children,
  type ComponentProps,
  type CSSProperties,
  createContext,
  isValidElement,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type RefCallback,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { Button } from "~/ui/button";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Side } from "~/ui/lib/ui-types";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "SpeedDial";
const TRIGGER_NAME = "SpeedDialTrigger";
const CONTENT_NAME = "SpeedDialContent";
const ITEM_NAME = "SpeedDialItem";
const ACTION_NAME = "SpeedDialAction";
const LABEL_NAME = "SpeedDialLabel";

const ACTION_SELECT = "speedDial.actionSelect";
const INTERACT_OUTSIDE = "speedDial.interactOutside";
const EVENT_OPTIONS = { bubbles: true, cancelable: true };

const DEFAULT_GAP = 8;
const DEFAULT_OFFSET = 8;
const DEFAULT_ITEM_DELAY = 50;
const DEFAULT_HOVER_CLOSE_DELAY = 100;
const DEFAULT_ANIMATION_DURATION = 200;

type ActivationMode = "click" | "hover";

interface DivProps
  extends Omit<ComponentProps<"div">, "children">,
    useRender.ComponentProps<"div"> {}

type RootElement = HTMLDivElement;
type ContentElement = HTMLDivElement;
type TriggerElement = HTMLButtonElement;
type ActionElement = HTMLButtonElement;

interface InteractOutsideEvent extends CustomEvent {
  detail: {
    originalEvent: PointerEvent;
  };
}

function getDataState(open: boolean): string {
  return open ? "open" : "closed";
}

function getTransformOrigin(side: Side): string {
  switch (side) {
    case "top":
      return "bottom center";
    case "bottom":
      return "top center";
    case "left":
      return "right center";
    case "right":
      return "left center";
    default:
      return "center center";
  }
}

interface StoreState {
  open: boolean;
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

interface NodeData {
  disabled: boolean;
  id: string;
  ref: RefObject<HTMLElement | null>;
}

interface SpeedDialContextValue {
  activationMode: ActivationMode;
  contentId: string;
  delay: number;
  disabled: boolean;
  getNodes: () => NodeData[];
  hoverCloseTimerRef: RefObject<number | null>;
  isPointerInsideReactTreeRef: RefObject<boolean>;
  onNodeRegister: (node: NodeData) => void;
  onNodeUnregister: (id: string) => void;
  rootRef: RefObject<RootElement | null>;
  side: Side;
  triggerRef: RefObject<TriggerElement | null>;
}

const SpeedDialContext = createContext<SpeedDialContextValue | null>(null);

function useSpeedDialContext(consumerName: string) {
  const context = useContext(SpeedDialContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface SpeedDialProps extends DivProps {
  activationMode?: ActivationMode;
  defaultOpen?: boolean;
  delay?: number;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  side?: Side;
}

export function SpeedDial(props: SpeedDialProps) {
  const {
    open: openProp,
    defaultOpen,
    onOpenChange,
    onPointerDownCapture: onPointerDownCaptureProp,
    side = "top",
    activationMode = "click",
    delay = 250,
    render,
    disabled = false,
    className,
    ref,
    ...rootProps
  } = props;

  const contentId = useId();

  const rootRef = useRef<RootElement | null>(null);
  const composedRefs = useComposedRefs(ref, rootRef);

  const triggerRef = useRef<TriggerElement | null>(null);

  const nodesRef = useRef<Map<string, NodeData>>(new Map());
  const isPointerInsideReactTreeRef = useRef(false);
  const hoverCloseTimerRef = useRef<number | null>(null);

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    open: openProp ?? defaultOpen ?? false,
  }));

  const propsRef = useAsRef({
    onOpenChange,
    onPointerDownCapture: onPointerDownCaptureProp,
  });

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

        if (key === "open" && typeof value === "boolean") {
          stateRef.current.open = value;
          propsRef.current.onOpenChange?.(value);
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

  // kept: identity-as-cache-key for consumer effect deps (trigger/action register effects)
  const getNodes = useCallback(
    () =>
      Array.from(nodesRef.current.values())
        .filter((node) => node.ref.current)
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
        }),
    []
  );

  // kept: identity-as-cache-key for consumer effect deps
  const onNodeRegister = useCallback((node: NodeData) => {
    nodesRef.current.set(node.id, node);
  }, []);

  // kept: identity-as-cache-key for consumer effect deps
  const onNodeUnregister = useCallback((id: string) => {
    nodesRef.current.delete(id);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (openProp !== undefined) {
      store.setState("open", openProp);
    }
  }, [openProp]);

  const open = useStore((state) => state.open, store);

  const onPointerDownCapture = (event: ReactPointerEvent<RootElement>) => {
    propsRef.current?.onPointerDownCapture?.(event);
    if (event.defaultPrevented) return;

    const target = event.target as HTMLElement;
    const nodes = getNodes();
    const isInteractiveElement = nodes.some((node) =>
      node.ref.current?.contains(target)
    );

    isPointerInsideReactTreeRef.current = isInteractiveElement;
  };

  const contextValue: SpeedDialContextValue = {
    activationMode,
    contentId,
    delay,
    disabled,
    getNodes,
    hoverCloseTimerRef,
    isPointerInsideReactTreeRef,
    onNodeRegister,
    onNodeUnregister,
    rootRef,
    side,
    triggerRef,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("relative flex flex-col items-end", className),
        onPointerDownCapture,
        ref: composedRefs,
      },
      rootProps
    ),
    render,
    state: {
      disabled,
      slot: "speed-dial",
      state: getDataState(open),
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <SpeedDialContext.Provider value={contextValue}>
        {element}
      </SpeedDialContext.Provider>
    </StoreContext.Provider>
  );
}

interface SpeedDialTriggerProps
  extends Omit<
    ComponentProps<typeof Button>,
    "onClick" | "onMouseEnter" | "onMouseLeave"
  > {
  onClick?: (event: ReactMouseEvent<TriggerElement>) => void;
  onMouseEnter?: (event: ReactMouseEvent<TriggerElement>) => void;
  onMouseLeave?: (event: ReactMouseEvent<TriggerElement>) => void;
}

export function SpeedDialTrigger(props: SpeedDialTriggerProps) {
  const {
    onClick: onClickProp,
    onMouseEnter: onMouseEnterProp,
    onMouseLeave: onMouseLeaveProp,
    className,
    disabled: disabledProp,
    id,
    ref,
    ...triggerProps
  } = props;

  const store = useStoreContext(TRIGGER_NAME);

  const {
    onNodeRegister,
    onNodeUnregister,
    contentId,
    hoverCloseTimerRef,
    triggerRef,
    activationMode,
    delay,
    disabled,
  } = useSpeedDialContext(TRIGGER_NAME);

  const open = useStore((state) => state.open);
  const isDisabled = disabledProp || disabled;

  const instanceId = useId();
  const triggerId = id ?? instanceId;

  const composedRef = useComposedRefs(ref, triggerRef);
  const hoverOpenTimerRef = useRef<number | null>(null);

  useIsomorphicLayoutEffect(() => {
    onNodeRegister({
      disabled: isDisabled,
      id: triggerId,
      ref: triggerRef,
    });

    return () => {
      onNodeUnregister(triggerId);
    };
  }, [onNodeRegister, onNodeUnregister, triggerId, isDisabled]);

  useEffect(
    () => () => {
      if (hoverOpenTimerRef.current) {
        window.clearTimeout(hoverOpenTimerRef.current);
      }
      if (hoverCloseTimerRef.current) {
        window.clearTimeout(hoverCloseTimerRef.current);
      }
    },
    [hoverCloseTimerRef]
  );

  const onClick = (event: ReactMouseEvent<TriggerElement>) => {
    onClickProp?.(event);
    if (event.defaultPrevented) return;

    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }

    store.setState("open", !open);
  };

  const onMouseEnter = (event: ReactMouseEvent<TriggerElement>) => {
    onMouseEnterProp?.(event);
    if (event.defaultPrevented || activationMode !== "hover" || isDisabled)
      return;

    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }

    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
    }

    hoverOpenTimerRef.current = window.setTimeout(() => {
      store.setState("open", true);
    }, delay);
  };

  const onMouseLeave = (event: ReactMouseEvent<TriggerElement>) => {
    onMouseLeaveProp?.(event);
    if (event.defaultPrevented || activationMode !== "hover" || isDisabled)
      return;

    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }

    hoverCloseTimerRef.current = window.setTimeout(() => {
      store.setState("open", false);
    }, DEFAULT_HOVER_CLOSE_DELAY);
  };

  return (
    <Button
      aria-controls={contentId}
      aria-expanded={open}
      aria-haspopup="menu"
      data-slot="speed-dial-trigger"
      data-state={getDataState(open)}
      disabled={isDisabled}
      id={triggerId}
      role="button"
      size="lg"
      type="button"
      {...triggerProps}
      className={cn("rounded-full", className)}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      ref={composedRef}
    />
  );
}

interface SpeedDialItemImplContextValue {
  delay: number;
  open: boolean;
}

const SpeedDialItemImplContext =
  createContext<SpeedDialItemImplContextValue | null>(null);

function useSpeedDialItemImplContext() {
  return useContext(SpeedDialItemImplContext);
}

interface SpeedDialItemImplProps {
  children: ReactNode;
  delay: number;
  open: boolean;
}

function SpeedDialItemImpl({ delay, open, children }: SpeedDialItemImplProps) {
  const contextValue: SpeedDialItemImplContextValue = { delay, open };

  return (
    <SpeedDialItemImplContext.Provider value={contextValue}>
      {children}
    </SpeedDialItemImplContext.Provider>
  );
}

const speedDialContentVariants = cva(
  "absolute z-50 flex gap-[var(--speed-dial-gap)] data-[state=closed]:pointer-events-none",
  {
    defaultVariants: {
      side: "top",
    },
    variants: {
      side: {
        bottom: "flex-col items-end",
        left: "flex-row-reverse items-center",
        right: "flex-row items-center",
        top: "flex-col-reverse items-end",
      },
    },
  }
);

interface SpeedDialContentProps
  extends DivProps,
    VariantProps<typeof speedDialContentVariants> {
  forceMount?: boolean;
  gap?: number;
  offset?: number;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onInteractOutside?: (event: InteractOutsideEvent) => void;
}

export function SpeedDialContent(props: SpeedDialContentProps) {
  const {
    offset = DEFAULT_OFFSET,
    gap = DEFAULT_GAP,
    forceMount = false,
    onEscapeKeyDown,
    onInteractOutside,
    onMouseEnter: onMouseEnterProp,
    onMouseLeave: onMouseLeaveProp,
    render,
    className,
    children,
    style,
    ref,
    ...contentProps
  } = props;

  const store = useStoreContext(CONTENT_NAME);
  const open = useStore((state) => state.open);

  const {
    contentId,
    side,
    getNodes,
    rootRef,
    triggerRef,
    isPointerInsideReactTreeRef,
    hoverCloseTimerRef,
    activationMode,
  } = useSpeedDialContext(CONTENT_NAME);

  const contentRef = useRef<ContentElement | null>(null);
  const composedRef: RefCallback<ContentElement> = useComposedRefs(
    ref,
    contentRef
  );

  const propsRef = useAsRef({
    onEscapeKeyDown,
    onInteractOutside,
    onMouseEnter: onMouseEnterProp,
    onMouseLeave: onMouseLeaveProp,
  });

  const orientation =
    side === "top" || side === "bottom" ? "vertical" : "horizontal";

  const transformOrigin = getTransformOrigin(side);

  const ownerDocument =
    contentRef.current?.ownerDocument ?? globalThis?.document;

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [renderState, setRenderState] = useState({
    animating: false,
    shouldRender: false,
  });
  const [position, setPosition] = useState<CSSProperties>({});

  const openRafRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      if (unmountTimerRef.current) {
        clearTimeout(unmountTimerRef.current);
        unmountTimerRef.current = null;
      }

      setRenderState((prev) => ({ ...prev, shouldRender: true }));

      if (openRafRef.current) cancelAnimationFrame(openRafRef.current);
      openRafRef.current = requestAnimationFrame(() => {
        setRenderState((prev) => ({ ...prev, animating: true }));
        openRafRef.current = null;
      });

      return () => {
        if (openRafRef.current) {
          cancelAnimationFrame(openRafRef.current);
          openRafRef.current = null;
        }
      };
    }
    setRenderState((prev) => ({ ...prev, animating: false }));

    if (!forceMount) {
      const childCount = Children.count(children);
      const animationDuration = DEFAULT_ANIMATION_DURATION;
      const longestDelay = (childCount - 1) * DEFAULT_ITEM_DELAY;
      const totalDuration = longestDelay + animationDuration;

      unmountTimerRef.current = window.setTimeout(() => {
        setRenderState((prev) => ({ ...prev, shouldRender: false }));
      }, totalDuration);

      return () => {
        if (unmountTimerRef.current) {
          clearTimeout(unmountTimerRef.current);
          unmountTimerRef.current = null;
        }
      };
    }
  }, [open, forceMount, children]);

  // kept: identity-as-cache-key for useIsomorphicLayoutEffect dep
  const updatePosition = useCallback(() => {
    if (!(triggerRef.current && open)) return;

    const newPosition: CSSProperties = {};

    switch (side) {
      case "top":
        newPosition.bottom = `calc(100% + ${offset}px)`;
        newPosition.right = "0";
        break;
      case "bottom":
        newPosition.top = `calc(100% + ${offset}px)`;
        newPosition.right = "0";
        break;
      case "left":
        newPosition.right = `calc(100% + ${offset}px)`;
        newPosition.top = "0";
        break;
      case "right":
        newPosition.left = `calc(100% + ${offset}px)`;
        newPosition.top = "0";
        break;
      default:
        break;
    }

    setPosition((prev) => {
      const hasChanged = Object.keys(newPosition).some((key) => {
        const k = key as keyof typeof newPosition;
        return prev[k] !== newPosition[k];
      });
      return hasChanged ? newPosition : prev;
    });
  }, [triggerRef, open, side, offset]);

  useIsomorphicLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        propsRef.current?.onEscapeKeyDown?.(event);
        if (event.defaultPrevented) return;

        store.setState("open", false);
      }

      if (event.key === "Tab") {
        const focusableElements = getNodes()
          .filter((node) => !node.disabled)
          .map((node) => node.ref.current);

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements.at(-1);
        const activeElement = ownerDocument.activeElement;

        if (event.shiftKey) {
          if (activeElement === firstElement) {
            store.setState("open", false);
          }
        } else if (activeElement === lastElement) {
          store.setState("open", false);
        }
      }
    };

    ownerDocument.addEventListener("keydown", onKeyDown);
    return () => ownerDocument.removeEventListener("keydown", onKeyDown);
  }, [open, propsRef, ownerDocument, store, getNodes]);

  const onClickRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!open) return;

    isPointerInsideReactTreeRef.current = false;

    const onPointerDown = (event: PointerEvent) => {
      if (event.target && !isPointerInsideReactTreeRef.current) {
        const target = event.target as HTMLElement;
        const isOutside = !rootRef.current?.contains(target);

        function onDismiss() {
          if (isOutside) {
            const interactEvent = new CustomEvent(INTERACT_OUTSIDE, {
              ...EVENT_OPTIONS,
              detail: { originalEvent: event },
            }) as InteractOutsideEvent;

            propsRef.current?.onInteractOutside?.(interactEvent);
            if (interactEvent.defaultPrevented) return;
          }

          store.setState("open", false);
        }

        if (event.pointerType === "touch") {
          ownerDocument.removeEventListener("click", onClickRef.current);
          onClickRef.current = onDismiss;
          ownerDocument.addEventListener("click", onClickRef.current, {
            once: true,
          });
        } else {
          onDismiss();
        }
      } else {
        ownerDocument.removeEventListener("click", onClickRef.current);
      }
      isPointerInsideReactTreeRef.current = false;
    };

    const timerId = window.setTimeout(() => {
      ownerDocument.addEventListener("pointerdown", onPointerDown);
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      ownerDocument.removeEventListener("pointerdown", onPointerDown);
      ownerDocument.removeEventListener("click", onClickRef.current);
    };
  }, [
    open,
    rootRef,
    isPointerInsideReactTreeRef,
    propsRef,
    ownerDocument,
    store,
  ]);

  const onMouseEnter = (event: ReactMouseEvent<ContentElement>) => {
    propsRef.current?.onMouseEnter?.(event);
    if (event.defaultPrevented || activationMode !== "hover") return;

    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const onMouseLeave = (event: ReactMouseEvent<ContentElement>) => {
    propsRef.current?.onMouseLeave?.(event);
    if (event.defaultPrevented || activationMode !== "hover") return;

    hoverCloseTimerRef.current = window.setTimeout(() => {
      store.setState("open", false);
    }, DEFAULT_HOVER_CLOSE_DELAY);
  };

  const contentStyle = {
    "--speed-dial-gap": `${gap}px`,
    "--speed-dial-offset": `${offset}px`,
    "--speed-dial-transform-origin": transformOrigin,
    ...position,
    ...style,
  } as CSSProperties;

  const totalChildren = Children.count(children);
  const processedChildren = Children.map(children, (child, index) => {
    if (!isValidElement(child)) return child;

    const delay = renderState.animating
      ? index * DEFAULT_ITEM_DELAY
      : (totalChildren - index - 1) * DEFAULT_ITEM_DELAY;

    return (
      <SpeedDialItemImpl
        delay={delay}
        key={child.key ?? index}
        open={renderState.animating}
      >
        {child}
      </SpeedDialItemImpl>
    );
  });

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-orientation": orientation,
        children: processedChildren,
        className: cn(speedDialContentVariants({ className, side })),
        id: contentId,
        onMouseEnter,
        onMouseLeave,
        ref: composedRef,
        role: "menu",
        style: contentStyle,
      },
      contentProps
    ),
    render,
    state: {
      orientation,
      side,
      slot: "speed-dial-content",
      state: getDataState(renderState.animating),
    },
  });

  const shouldMount = forceMount || renderState.shouldRender;

  if (!(mounted && shouldMount)) return null;

  return element;
}

const speedDialItemVariants = cva(
  "flex items-center gap-2 transition-[translate,opacity] [transition-delay:var(--speed-dial-delay)] [transition-duration:var(--speed-dial-animation-duration)] data-[state=open]:translate-x-0 data-[state=open]:translate-y-0 data-[state=closed]:opacity-0 data-[state=open]:opacity-100",
  {
    compoundVariants: [
      {
        className: "data-[state=closed]:translate-y-2",
        side: "top",
      },
      {
        className: "data-[state=closed]:-translate-y-2",
        side: "bottom",
      },
      {
        className: "data-[state=closed]:translate-x-2",
        side: "left",
      },
      {
        className: "data-[state=closed]:-translate-x-2",
        side: "right",
      },
    ],
    defaultVariants: {
      side: "top",
    },
    variants: {
      side: {
        bottom: "justify-end",
        left: "flex-row-reverse justify-start",
        right: "justify-start",
        top: "justify-end",
      },
    },
  }
);

interface SpeedDialItemContextValue {
  actionId: string;
  labelId: string;
}

const SpeedDialItemContext = createContext<SpeedDialItemContextValue | null>(
  null
);

function useSpeedDialItemContext(consumerName: string) {
  const context = useContext(SpeedDialItemContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ITEM_NAME}\``);
  }
  return context;
}

export function SpeedDialItem(props: DivProps) {
  const { render, className, style, children, ...itemProps } = props;

  const { side } = useSpeedDialContext(ITEM_NAME);
  const itemImplContext = useSpeedDialItemImplContext();
  const delay = itemImplContext?.delay ?? 0;
  const open = itemImplContext?.open ?? false;

  const actionId = useId();
  const labelId = useId();

  const contextValue: SpeedDialItemContextValue = { actionId, labelId };

  const itemStyle = {
    "--speed-dial-animation-duration": `${DEFAULT_ANIMATION_DURATION}ms`,
    "--speed-dial-delay": `${delay}ms`,
    ...style,
  } as CSSProperties;

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children,
        className: cn(speedDialItemVariants({ className, side })),
        role: "none",
        style: itemStyle,
      },
      itemProps
    ),
    render,
    state: {
      side,
      slot: "speed-dial-item",
      state: getDataState(open),
    },
  });

  return (
    <SpeedDialItemContext.Provider value={contextValue}>
      {element}
    </SpeedDialItemContext.Provider>
  );
}

interface SpeedDialActionProps
  extends Omit<ComponentProps<typeof Button>, "onSelect" | "onClick"> {
  onClick?: (event: ReactMouseEvent<ActionElement>) => void;
  onSelect?: (event: Event) => void;
}

export function SpeedDialAction(props: SpeedDialActionProps) {
  const {
    onSelect,
    onClick: onClickProp,
    className,
    disabled,
    id,
    ref,
    ...actionProps
  } = props;

  const propsRef = useAsRef({
    onClick: onClickProp,
    onSelect,
  });

  const store = useStoreContext(ACTION_NAME);

  const { onNodeRegister, onNodeUnregister } = useSpeedDialContext(ACTION_NAME);
  const { actionId: itemActionId, labelId } =
    useSpeedDialItemContext(ACTION_NAME);

  const actionId = id ?? itemActionId;

  const actionRef = useRef<ActionElement | null>(null);
  const composedRefs = useComposedRefs(ref, actionRef);

  useIsomorphicLayoutEffect(() => {
    onNodeRegister({
      disabled: !!disabled,
      id: actionId,
      ref: actionRef,
    });

    return () => {
      onNodeUnregister(actionId);
    };
  }, [onNodeRegister, onNodeUnregister, actionId, disabled]);

  const onClick = (event: ReactMouseEvent<ActionElement>) => {
    propsRef.current?.onClick?.(event);
    if (event.defaultPrevented) return;

    const action = actionRef.current;
    if (!action) return;

    const actionSelectEvent = new CustomEvent(ACTION_SELECT, EVENT_OPTIONS);

    action.addEventListener(
      ACTION_SELECT,
      (event) => propsRef.current?.onSelect?.(event),
      {
        once: true,
      }
    );

    action.dispatchEvent(actionSelectEvent);
    if (actionSelectEvent.defaultPrevented) return;

    store.setState("open", false);
  };

  return (
    <Button
      aria-labelledby={labelId}
      data-slot="speed-dial-action"
      disabled={disabled}
      id={actionId}
      ref={composedRefs}
      role="menuitem"
      size="lg"
      type="button"
      variant="outline"
      {...actionProps}
      className={cn("rounded-full bg-accent shadow-md", className)}
      onClick={onClick}
    />
  );
}

export function SpeedDialLabel({ render, className, ...props }: DivProps) {
  const { labelId } = useSpeedDialItemContext(LABEL_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "pointer-events-none whitespace-nowrap rounded-md bg-popover px-2 py-1 text-popover-foreground text-sm shadow-md",
          className
        ),
        id: labelId,
      },
      props
    ),
    render,
    state: {
      slot: "speed-dial-label",
    },
  });
}
