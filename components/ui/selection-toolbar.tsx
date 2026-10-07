"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  autoUpdate,
  flip,
  hide,
  limitShift,
  type Middleware,
  offset,
  type Placement,
  shift,
  size,
  useFloating,
} from "@floating-ui/react-dom";
import {
  type ComponentProps,
  type ComponentRef,
  createContext,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import * as ReactDOM from "react-dom";

import { Button } from "~/ui/button";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Align, Side } from "~/ui/lib/ui-types";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "SelectionToolbar";
const ITEM_NAME = "SelectionToolbarItem";

type Boundary = Element | null;

interface DivProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

function getSideAndAlignFromPlacement(placement: Placement) {
  const [side, align = "center"] = placement.split("-");
  return [side as Side, align as Align] as const;
}

function isNotNull<T>(value: T | null): value is T {
  return value !== null;
}

interface SelectionRect {
  height: number;
  left: number;
  top: number;
  width: number;
}

interface StoreState {
  open: boolean;
  selectedText: string;
  selectionRect: SelectionRect | null;
}

interface Store {
  batch: (fn: () => void) => void;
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

export function useSelectionToolbar<T>(
  selector: (state: StoreState) => T,

  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(
      `\`useSelectionToolbar\` must be used within \`${ROOT_NAME}\``
    );
  }

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
export interface SelectionToolbarProps
  extends Omit<DivProps, "open">,
    useRender.ComponentProps<"div"> {
  align?: Align;
  alignOffset?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Boundary | Boundary[];
  collisionPadding?: number | Partial<Record<Side, number>>;
  container?: HTMLElement | RefObject<HTMLElement | null> | null;
  hideWhenDetached?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelectionChange?: (text: string) => void;
  open?: boolean;
  portalContainer?: Element | DocumentFragment | null;
  side?: Side;
  sideOffset?: number;
  sticky?: "partial" | "always";
  updatePositionStrategy?: "optimized" | "always";
}

export function SelectionToolbar(props: SelectionToolbarProps) {
  const {
    open: openProp,
    onOpenChange,
    onSelectionChange,
    container: containerProp,
    portalContainer: portalContainerProp,
    side = "top",
    sideOffset = 8,
    align = "center",
    alignOffset = 0,
    avoidCollisions = true,
    collisionBoundary = [],
    collisionPadding: collisionPaddingProp = 0,
    sticky = "partial",
    hideWhenDetached = false,
    updatePositionStrategy = "optimized",
    className,
    style,
    render,
    ...rootProps
  } = props;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    open: openProp ?? false,
    selectedText: "",
    selectionRect: null,
  }));

  const propsRef = useAsRef({
    onOpenChange,
    onSelectionChange,
  });

  // stable by contract — useEffectEvent (effect-only)
  const getContainer = useEffectEvent((): HTMLElement | null => {
    if (containerProp === undefined || containerProp === null) return null;
    if (typeof containerProp === "object" && "current" in containerProp) {
      return containerProp.current;
    }
    return containerProp;
  });

  // kept: useSyncExternalStore store identity stability contract
  const store = useMemo<Store>(() => {
    let isBatching = false;

    return {
      batch: (fn: () => void) => {
        if (isBatching) {
          fn();
          return;
        }
        isBatching = true;
        try {
          fn();
        } finally {
          isBatching = false;
          store.notify();
        }
      },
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
        } else if (key === "selectedText" && typeof value === "string") {
          stateRef.current.selectedText = value;
          propsRef.current.onSelectionChange?.(value);
        } else {
          stateRef.current[key] = value;
        }

        if (!isBatching) {
          store.notify();
        }
      },
      subscribe: (callback) => {
        listenersRef.current.add(callback);
        return () => listenersRef.current.delete(callback);
      },
    };
  }, [listenersRef, stateRef, propsRef]);

  useIsomorphicLayoutEffect(() => {
    if (openProp !== undefined) {
      store.setState("open", openProp);
    }
  }, [openProp]);

  const open = useSelectionToolbar((state) => state.open, store);
  const selectionRect = useSelectionToolbar(
    (state) => state.selectionRect,
    store
  );

  const rafRef = useRef<number | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // kept: floating-ui reference element identity-as-cache-key
  const virtualElement = useMemo(() => {
    if (!selectionRect) return null;

    return {
      getBoundingClientRect: () => ({
        bottom: selectionRect.top + selectionRect.height,
        height: selectionRect.height,
        left: selectionRect.left,
        right: selectionRect.left + selectionRect.width,
        top: selectionRect.top,
        width: selectionRect.width,
        x: selectionRect.left,
        y: selectionRect.top,
      }),
    };
  }, [selectionRect]);

  // kept: floating-ui middleware identity-as-cache-key
  const transformOrigin = useMemo<Middleware>(
    () => ({
      fn(data) {
        const { placement, rects } = data;
        const [placedSide, placedAlign] =
          getSideAndAlignFromPlacement(placement);
        const noArrowAlign = { center: "50%", end: "100%", start: "0%" }[
          placedAlign
        ];

        let x = "";
        let y = "";

        if (placedSide === "bottom") {
          x = noArrowAlign;
          y = "0px";
        } else if (placedSide === "top") {
          x = noArrowAlign;
          y = `${rects.floating.height}px`;
        } else if (placedSide === "right") {
          x = "0px";
          y = noArrowAlign;
        } else if (placedSide === "left") {
          x = `${rects.floating.width}px`;
          y = noArrowAlign;
        }
        return { data: { x, y } };
      },
      name: "transformOrigin",
    }),
    []
  );

  const desiredPlacement = (side +
    (align === "center" ? "" : `-${align}`)) as Placement;

  const collisionPadding =
    typeof collisionPaddingProp === "number"
      ? collisionPaddingProp
      : { bottom: 0, left: 0, right: 0, top: 0, ...collisionPaddingProp };

  const boundary = Array.isArray(collisionBoundary)
    ? collisionBoundary
    : [collisionBoundary];

  const hasExplicitBoundaries = boundary.length > 0;

  // kept: floating-ui middleware option identity-as-cache-key
  const detectOverflowOptions = useMemo(
    () => ({
      altBoundary: hasExplicitBoundaries,
      boundary: boundary.filter(isNotNull),
      padding: collisionPadding,
    }),
    [collisionPadding, boundary, hasExplicitBoundaries]
  );

  // kept: floating-ui middleware identity-as-cache-key
  const sizeMiddleware = useMemo(
    () =>
      size({
        ...detectOverflowOptions,
        apply: ({ elements, rects, availableWidth, availableHeight }) => {
          const { width: anchorWidth, height: anchorHeight } = rects.reference;
          const contentStyle = elements.floating.style;
          contentStyle.setProperty(
            "--selection-toolbar-available-width",
            `${availableWidth}px`
          );
          contentStyle.setProperty(
            "--selection-toolbar-available-height",
            `${availableHeight}px`
          );
          contentStyle.setProperty(
            "--selection-toolbar-anchor-width",
            `${anchorWidth}px`
          );
          contentStyle.setProperty(
            "--selection-toolbar-anchor-height",
            `${anchorHeight}px`
          );
        },
      }),
    [detectOverflowOptions]
  );

  // kept: floating-ui middleware array identity-as-cache-key
  const middleware = useMemo<Array<Middleware | false | undefined>>(
    () => [
      offset({ alignmentAxis: alignOffset, mainAxis: sideOffset }),
      avoidCollisions &&
        shift({
          crossAxis: false,
          limiter: sticky === "partial" ? limitShift() : undefined,
          mainAxis: true,
          ...detectOverflowOptions,
        }),
      avoidCollisions && flip({ ...detectOverflowOptions }),
      sizeMiddleware,
      transformOrigin,
      hideWhenDetached &&
        hide({ strategy: "referenceHidden", ...detectOverflowOptions }),
    ],
    [
      sideOffset,
      alignOffset,
      avoidCollisions,
      sticky,
      detectOverflowOptions,
      sizeMiddleware,
      transformOrigin,
      hideWhenDetached,
    ]
  );

  const { refs, floatingStyles, isPositioned, middlewareData } = useFloating({
    elements: {
      reference: virtualElement,
    },
    middleware,
    open: open && !!virtualElement,
    placement: desiredPlacement,
    strategy: "fixed",
    whileElementsMounted: (reference, floating, update) =>
      autoUpdate(reference, floating, update, {
        animationFrame: updatePositionStrategy === "always",
      }),
  });

  // stable by contract — useEffectEvent (effect-only)
  const closeToolbar = useEffectEvent(() => {
    const state = store.getState();
    if (state.open || state.selectedText || state.selectionRect) {
      store.batch(() => {
        store.setState("open", false);
        store.setState("selectedText", "");
        store.setState("selectionRect", null);
      });
    }
  });

  // stable by contract — useEffectEvent (effect-only)
  const updateSelection = useEffectEvent(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      closeToolbar();
      return;
    }

    const text = selection.toString().trim();
    if (!text) {
      closeToolbar();
      return;
    }

    if (containerProp !== undefined) {
      const resolvedContainer = getContainer();
      if (!resolvedContainer) return;

      const range = selection.getRangeAt(0);
      const commonAncestor = range.commonAncestorContainer;
      const element =
        commonAncestor.nodeType === Node.ELEMENT_NODE
          ? (commonAncestor as Element)
          : commonAncestor.parentElement;

      if (!(element && resolvedContainer.contains(element))) {
        closeToolbar();
        return;
      }
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const state = store.getState();
    const hasChanges =
      state.selectedText !== text ||
      !state.selectionRect ||
      state.selectionRect.top !== rect.top ||
      state.selectionRect.left !== rect.left ||
      state.selectionRect.width !== rect.width ||
      state.selectionRect.height !== rect.height ||
      !state.open;

    if (hasChanges) {
      store.batch(() => {
        store.setState("selectedText", text);
        store.setState("selectionRect", {
          height: rect.height,
          left: rect.left,
          top: rect.top,
          width: rect.width,
        });
        store.setState("open", true);
      });
    }
  });

  // stable by contract — useEffectEvent (effect-only)
  const scheduleUpdate = useEffectEvent(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      if (store.getState().open) {
        updateSelection();
      }
      rafRef.current = null;
    });
  });

  useEffect(() => {
    const container = getContainer() ?? document;

    function onMouseUp() {
      requestAnimationFrame(() => {
        updateSelection();
      });
    }

    function onSelectionChange() {
      const selection = window.getSelection();
      if (!selection?.toString().trim()) {
        closeToolbar();
      }
    }

    container.addEventListener("mouseup", onMouseUp);
    document.addEventListener("selectionchange", onSelectionChange);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      container.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("selectionchange", onSelectionChange);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  // stable by contract — useEffectEvent (effect-only)
  const clearSelection = useEffectEvent(() => {
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
    closeToolbar();
  });

  useEffect(() => {
    if (!open) return;

    function onMouseDown(event: MouseEvent) {
      const target = event.target as Node;
      if (refs.floating.current && !refs.floating.current.contains(target)) {
        clearSelection();
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        clearSelection();
      }
    }

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, refs.floating]);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-label": "Text formatting toolbar",
        className: cn(
          // Layout & Size
          "flex items-center gap-0.5 px-inset-1 py-inset-1",
          // Shape & Border
          "relative rounded-lg border bg-card shadow-lg outline-none",
          // Pseudo-elements (surface glow)
          "before:pointer-events-none before:absolute before:inset-0 before:rounded-inset-lg",
          "surface-glow",
          // Animation
          isPositioned &&
            "fade-in-0 zoom-in-95 animate-in duration-200 [animation-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "motion-reduce:animate-none motion-reduce:transition-none",
          className
        ),
        role: "toolbar",
        style: {
          animation: isPositioned ? undefined : "none",
          transformOrigin: middlewareData.transformOrigin
            ? `${middlewareData.transformOrigin.x} ${middlewareData.transformOrigin.y}`
            : undefined,
          ...style,
        },
      },
      rootProps
    ),
    render,
    state: {
      slot: "selection-toolbar",
      state: open ? "open" : "closed",
    },
  });

  const portalContainer =
    portalContainerProp ?? (mounted ? globalThis.document?.body : null);

  if (!(portalContainer && open)) return null;

  return (
    <StoreContext.Provider value={store}>
      {ReactDOM.createPortal(
        <div
          data-state={isPositioned ? "positioned" : "measuring"}
          ref={refs.setFloating}
          style={{
            ...floatingStyles,
            minWidth: "max-content",
            transform: isPositioned
              ? floatingStyles.transform
              : "translate(0, -200%)",
            ...(middlewareData.hide?.referenceHidden && {
              pointerEvents: "none",
              visibility: "hidden",
            }),
          }}
        >
          {element}
        </div>,
        portalContainer
      )}
    </StoreContext.Provider>
  );
}

interface SelectionToolbarItemProps
  extends Omit<
    ComponentProps<typeof Button>,
    "onSelect" | "onClick" | "onPointerDown" | "onPointerUp"
  > {
  onClick?: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  onPointerDown?: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerUp?: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onSelect?: (text: string, event: Event) => void;
}

export function SelectionToolbarItem(props: SelectionToolbarItemProps) {
  const {
    onSelect: onSelectProp,
    onClick: onClickProp,
    onPointerDown: onPointerDownProp,
    onPointerUp: onPointerUpProp,
    className,
    ref,
    ...itemProps
  } = props;

  const store = useStoreContext(ITEM_NAME);

  const propsRef = useAsRef({
    onClick: onClickProp,
    onPointerDown: onPointerDownProp,
    onPointerUp: onPointerUpProp,
    onSelect: onSelectProp,
  });

  const itemRef = useRef<ItemElement>(null);
  const composedRef = useComposedRefs(ref, itemRef);
  const pointerTypeRef = useRef<PointerEvent["pointerType"]>("touch");

  function onSelect() {
    const item = itemRef.current;
    if (!item) return;

    const text = store.getState().selectedText;

    const selectEvent = new CustomEvent("selectiontoolbar.select", {
      bubbles: true,
      cancelable: true,
      detail: { text },
    });

    item.addEventListener(
      "selectiontoolbar.select",
      (event) => propsRef.current.onSelect?.(text, event),
      {
        once: true,
      }
    );

    item.dispatchEvent(selectEvent);
  }

  function onPointerDown(event: ReactPointerEvent<ItemElement>) {
    pointerTypeRef.current = event.pointerType;
    propsRef.current.onPointerDown?.(event);

    if (event.pointerType === "mouse") {
      event.preventDefault();
    }
  }

  function onClick(event: ReactMouseEvent<ItemElement>) {
    propsRef.current.onClick?.(event);
    if (event.defaultPrevented) return;

    if (pointerTypeRef.current !== "mouse") {
      onSelect();
    }
  }

  function onPointerUp(event: ReactPointerEvent<ItemElement>) {
    propsRef.current.onPointerUp?.(event);
    if (event.defaultPrevented) return;

    if (pointerTypeRef.current === "mouse") {
      onSelect();
    }
  }

  return (
    <Button
      data-slot="selection-toolbar-item"
      size="xs"
      type="button"
      variant="ghost"
      {...itemProps}
      className={className}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      ref={composedRef}
    />
  );
}

type ItemElement = ComponentRef<typeof SelectionToolbarItem>;

export function SelectionToolbarSeparator(props: DivProps) {
  const { className, render, ...separatorProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-hidden": "true",
        "aria-orientation": "vertical",
        className: cn("mx-0.5 h-5 w-px bg-border", className),
        role: "separator",
      },
      separatorProps
    ),
    render,
    state: {
      slot: "selection-toolbar-separator",
    },
  });
}
