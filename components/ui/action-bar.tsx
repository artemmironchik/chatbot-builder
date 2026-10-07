"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type ComponentRef,
  createContext,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import * as ReactDOM from "react-dom";

import { Button } from "~/ui/button";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Orientation } from "~/ui/lib/ui-types";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";

import { cn } from "~/lib/cn";

const ROOT_NAME = "ActionBar";
const GROUP_NAME = "ActionBarGroup";
const ITEM_NAME = "ActionBarItem";
const CLOSE_NAME = "ActionBarClose";
const SEPARATOR_NAME = "ActionBarSeparator";
const ITEM_SELECT = "actionbar.itemSelect";
const ENTRY_FOCUS = "actionbarFocusGroup.onEntryFocus";
const EVENT_OPTIONS = { bubbles: false, cancelable: true };

interface DivProps
  extends useRender.ComponentProps<"div">,
    ComponentProps<"div"> {}

type RootElement = ComponentRef<typeof ActionBar>;
type ItemElement = ComponentRef<typeof ActionBarItem>;

function focusFirst(
  candidates: RefObject<HTMLElement | null>[],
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

function wrapArray<T>(array: T[], startIndex: number) {
  return array.map<T>(
    (_, index) => array[(startIndex + index) % array.length] as T
  );
}

interface ItemData {
  disabled: boolean;
  id: string;
  ref: RefObject<ItemElement | null>;
}

interface ActionBarContextValue {
  loop: boolean;
  onOpenChange?: (open: boolean) => void;
  orientation: Orientation;
}

const ActionBarContext = createContext<ActionBarContextValue | null>(null);

function useActionBarContext(consumerName: string) {
  const context = useContext(ActionBarContext);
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
export interface ActionBarProps extends DivProps {
  align?: "start" | "center" | "end";
  alignOffset?: number;
  loop?: boolean;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  orientation?: Orientation;
  portalContainer?: Element | DocumentFragment | null;
  side?: "top" | "bottom";
  sideOffset?: number;
}
export function ActionBar(props: ActionBarProps) {
  const {
    open = false,
    onOpenChange,
    onEscapeKeyDown,
    side = "bottom",
    alignOffset = 0,
    align = "center",
    sideOffset = 16,
    portalContainer: portalContainerProp,

    orientation = "horizontal",
    loop = true,
    className,
    style,
    ref,
    render,
    ...rootProps
  } = props;

  const [mounted, setMounted] = useState(false);

  const rootRef = useRef<RootElement>(null);
  const composedRef = useComposedRefs(ref, rootRef);

  const propsRef = useAsRef({
    onEscapeKeyDown,
    onOpenChange,
  });

  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const ownerDocument = rootRef.current?.ownerDocument ?? document;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        propsRef.current.onEscapeKeyDown?.(event);
        if (!event.defaultPrevented) {
          propsRef.current.onOpenChange?.(false);
        }
      }
    }

    ownerDocument.addEventListener("keydown", onKeyDown);
    return () => ownerDocument.removeEventListener("keydown", onKeyDown);
  }, [open, propsRef]);

  const contextValue: ActionBarContextValue = {
    loop,
    onOpenChange,
    orientation,
  };

  const portalContainer =
    portalContainerProp ?? (mounted ? globalThis.document?.body : null);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-orientation": orientation,
        className: cn(
          // Layout & Size
          "fixed z-50",
          orientation === "horizontal"
            ? "flex flex-row items-center gap-2 px-inset-2 py-inset-1.5"
            : "flex flex-col items-start gap-2 px-inset-1.5 py-inset-2",
          // Shape & Border
          "rounded-lg border bg-card shadow-lg outline-none",
          // Pseudo-elements (surface glow)
          "before:pointer-events-none before:absolute before:inset-0 before:rounded-inset-lg",
          "surface-glow",
          // Animation
          "fade-in-0 zoom-in-95 animate-in duration-200 [animation-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "data-[side=bottom]:slide-in-from-bottom-4 data-[side=top]:slide-in-from-top-4",
          "motion-reduce:animate-none motion-reduce:transition-none",
          className
        ),
        ref: composedRef,
        role: "toolbar" as const,
        style: {
          [side]: `${sideOffset}px`,
          ...(align === "center" && {
            left: "50%",
            translate: "-50% 0",
          }),
          ...(align === "start" && { left: `${alignOffset}px` }),
          ...(align === "end" && { right: `${alignOffset}px` }),
          ...style,
        },
      },
      rootProps
    ),
    render,
    state: {
      align,
      orientation,
      side,
      slot: "action-bar",
    },
  });

  if (!(portalContainer && open)) return null;

  return (
    <ActionBarContext.Provider value={contextValue}>
      {ReactDOM.createPortal(element, portalContainer)}
    </ActionBarContext.Provider>
  );
}
export function ActionBarSelection(props: DivProps) {
  const { className, render, ...selectionProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex items-center gap-1 rounded-sm border px-2 py-1 font-medium text-sm tabular-nums",
          className
        ),
      },
      selectionProps
    ),
    render,
    state: {
      slot: "action-bar-selection",
    },
  });
}
export function ActionBarGroup(props: DivProps) {
  const {
    onBlur: onBlurProp,
    onFocus: onFocusProp,
    onMouseDown: onMouseDownProp,
    className,
    render,
    ref,
    ...groupProps
  } = props;

  const [tabStopId, setTabStopId] = useState<string | null>(null);
  const [isTabbingBackOut, setIsTabbingBackOut] = useState(false);
  const [focusableItemCount, setFocusableItemCount] = useState(0);

  const groupRef = useRef<HTMLDivElement>(null);
  const composedRef = useComposedRefs(ref, groupRef);
  const isClickFocusRef = useRef(false);
  const itemsRef = useRef<Map<string, ItemData>>(new Map());

  const { orientation } = useActionBarContext(GROUP_NAME);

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

  function onBlur(event: ReactFocusEvent<HTMLDivElement>) {
    onBlurProp?.(event);
    if (event.defaultPrevented) return;

    setIsTabbingBackOut(false);
  }

  function onFocus(event: ReactFocusEvent<HTMLDivElement>) {
    onFocusProp?.(event);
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
        const currentItem = items.find((item) => item.id === tabStopId);

        const candidateItems = [currentItem, ...items].filter(
          Boolean
        ) as ItemData[];
        const candidateRefs = candidateItems.map((item) => item.ref);
        focusFirst(candidateRefs, false);
      }
    }
    isClickFocusRef.current = false;
  }

  function onMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    onMouseDownProp?.(event);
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
        className: cn(
          "flex gap-2 outline-none",
          orientation === "horizontal"
            ? "items-center"
            : "w-full flex-col items-start",
          className
        ),
        onBlur,
        onFocus,
        onMouseDown,
        ref: composedRef,
        role: "group" as const,
        tabIndex: isTabbingBackOut || focusableItemCount === 0 ? -1 : 0,
      },
      groupProps
    ),
    render,
    state: {
      orientation,
      slot: "action-bar-group",
    },
  });

  return (
    <FocusContext.Provider value={focusContextValue}>
      {element}
    </FocusContext.Provider>
  );
}

interface ActionBarItemProps
  extends Omit<ComponentProps<typeof Button>, "onSelect"> {
  onSelect?: (event: Event) => void;
}
export function ActionBarItem(props: ActionBarItemProps) {
  const {
    onSelect,
    onClick: onClickProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    onMouseDown: onMouseDownProp,
    className,
    disabled,
    ref,
    ...itemProps
  } = props;

  const itemRef = useRef<ItemElement>(null);
  const composedRef = useComposedRefs(ref, itemRef);
  const isMouseClickRef = useRef(false);

  const { onOpenChange, orientation, loop } = useActionBarContext(ITEM_NAME);
  const focusContext = useFocusContext(ITEM_NAME);

  const itemId = useId();
  const isTabStop = focusContext.tabStopId === itemId;

  useIsomorphicLayoutEffect(() => {
    focusContext.onItemRegister({
      disabled: !!disabled,
      id: itemId,
      ref: itemRef,
    });

    if (!disabled) {
      focusContext.onFocusableItemAdd();
    }

    return () => {
      focusContext.onItemUnregister(itemId);
      if (!disabled) {
        focusContext.onFocusableItemRemove();
      }
    };
  }, [focusContext, itemId, disabled]);

  const onClick: ActionBarItemProps["onClick"] = (event) => {
    onClickProp?.(event);
    if (event.defaultPrevented) return;

    const item = itemRef.current;
    if (!item) return;

    const itemSelectEvent = new CustomEvent(ITEM_SELECT, {
      bubbles: true,
      cancelable: true,
    });

    item.addEventListener(ITEM_SELECT, (evt) => onSelect?.(evt), {
      once: true,
    });

    item.dispatchEvent(itemSelectEvent);

    if (!itemSelectEvent.defaultPrevented) {
      onOpenChange?.(false);
    }
  };

  const onFocus: ActionBarItemProps["onFocus"] = (event) => {
    onFocusProp?.(event);
    if (event.defaultPrevented) return;

    focusContext.onItemFocus(itemId);
    isMouseClickRef.current = false;
  };

  const onKeyDown: ActionBarItemProps["onKeyDown"] = (event) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "Tab" && event.shiftKey) {
      focusContext.onItemShiftTab();
      return;
    }

    if (event.target !== event.currentTarget) return;

    const key = event.key;
    let focusIntent: "first" | "last" | "prev" | "next" | undefined;

    if (orientation === "horizontal") {
      if (key === "ArrowLeft") focusIntent = "prev";
      else if (key === "ArrowRight") focusIntent = "next";
      else if (key === "Home") focusIntent = "first";
      else if (key === "End") focusIntent = "last";
    } else if (key === "ArrowUp") focusIntent = "prev";
    else if (key === "ArrowDown") focusIntent = "next";
    else if (key === "Home") focusIntent = "first";
    else if (key === "End") focusIntent = "last";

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

      queueMicrotask(() => focusFirst(candidateRefs));
    }
  };

  const onMouseDown: ActionBarItemProps["onMouseDown"] = (event) => {
    onMouseDownProp?.(event);
    if (event.defaultPrevented) return;

    isMouseClickRef.current = true;

    if (disabled) {
      event.preventDefault();
    } else {
      focusContext.onItemFocus(itemId);
    }
  };

  return (
    <Button
      data-slot="action-bar-item"
      disabled={disabled}
      size="sm"
      tabIndex={isTabStop ? 0 : -1}
      type="button"
      variant="secondary"
      {...itemProps}
      className={cn(orientation === "vertical" && "w-full", className)}
      onClick={onClick}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      onMouseDown={onMouseDown}
      ref={composedRef}
    />
  );
}

interface ActionBarCloseProps
  extends useRender.ComponentProps<"button">,
    ComponentProps<"button"> {}
export function ActionBarClose({
  render,
  className,
  onClick,
  ...props
}: ActionBarCloseProps) {
  const { onOpenChange } = useActionBarContext(CLOSE_NAME);

  const onCloseClick: ActionBarCloseProps["onClick"] = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;

    onOpenChange?.(false);
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          // Shape & Border
          "rounded-xxs opacity-70 outline-none",
          // Hover state
          "hover:opacity-100",
          // Focus state
          "focus-visible:focus-ring",
          // Disabled state
          "disabled:disabled-state",
          // Child selectors
          "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className
        ),
        onClick: onCloseClick,
        type: "button" as const,
      },
      props
    ),
    render,
    state: {
      slot: "action-bar-close",
    },
  });
}

interface ActionBarSeparatorProps extends DivProps {
  orientation?: Orientation;
}
export function ActionBarSeparator(props: ActionBarSeparatorProps) {
  const {
    orientation: orientationProp,
    render,
    className,
    ...separatorProps
  } = props;

  const context = useActionBarContext(SEPARATOR_NAME);
  const orientation = orientationProp ?? context.orientation;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-hidden": "true" as const,
        "aria-orientation": orientation,
        className: cn(
          "in-data-[slot=action-bar-selection]:ml-0.5 in-data-[slot=action-bar-selection]:h-4 in-data-[slot=action-bar-selection]:w-px bg-border",
          orientation === "horizontal" ? "h-6 w-px" : "h-px w-full",
          className
        ),
        role: "separator" as const,
      },
      separatorProps
    ),
    render,
    state: {
      orientation,
      slot: "action-bar-separator",
    },
  });
}
