"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import {
  type ComponentProps,
  createContext,
  type RefObject,
  useContext,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Orientation } from "~/ui/lib/ui-types";

import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

type Variant = "default" | "alternate";
type Status = "completed" | "active" | "pending";

type ItemElement = HTMLDivElement;

const ROOT_NAME = "Timeline";
const ITEM_NAME = "TimelineItem";
const DOT_NAME = "TimelineDot";
const CONNECTOR_NAME = "TimelineConnector";
const CONTENT_NAME = "TimelineContent";

function getItemStatus(itemIndex: number, activeIndex?: number): Status {
  if (activeIndex === undefined) return "pending";
  if (itemIndex < activeIndex) return "completed";
  if (itemIndex === activeIndex) return "active";
  return "pending";
}

function getSortedEntries(entries: [string, RefObject<ItemElement | null>][]) {
  return entries.sort((a, b) => {
    const elementA = a[1].current;
    const elementB = b[1].current;
    if (!(elementA && elementB)) return 0;
    const position = elementA.compareDocumentPosition(elementB);
    if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });
}

function useStore<T>(selector: (store: Store) => T): T {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error(`\`useStore\` must be used within \`${ROOT_NAME}\``);
  }

  const getSnapshot = () => selector(store);

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

interface StoreState {
  items: Map<string, RefObject<ItemElement | null>>;
}

interface Store {
  getItemIndex: (id: string) => number;
  getNextItemStatus: (id: string, activeIndex?: number) => Status | undefined;
  getState: () => StoreState;
  notify: () => void;
  onItemRegister: (id: string, ref: RefObject<ItemElement | null>) => void;
  onItemUnregister: (id: string) => void;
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

interface TimelineContextValue {
  activeIndex?: number;
  orientation: Orientation;
  variant: Variant;
}

const TimelineContext = createContext<TimelineContextValue | null>(null);

function useTimelineContext(consumerName: string) {
  const context = useContext(TimelineContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

const timelineVariants = cva(
  "relative flex [--timeline-connector-thickness:0.125rem] [--timeline-dot-size:0.875rem]",
  {
    compoundVariants: [
      {
        class: "gap-[var(--timeline-gap)] [--timeline-gap:2rem]",
        orientation: "vertical",
        variant: "default",
      },
      {
        class: "gap-[var(--timeline-gap)] [--timeline-gap:2rem]",
        orientation: "horizontal",
        variant: "default",
      },
      {
        class:
          "relative w-full gap-[var(--timeline-gap)] [--timeline-gap:0.75rem]",
        orientation: "vertical",
        variant: "alternate",
      },
      {
        class: "items-center gap-[var(--timeline-gap)] [--timeline-gap:1rem]",
        orientation: "horizontal",
        variant: "alternate",
      },
    ],
    defaultVariants: {
      orientation: "vertical",
      variant: "default",
    },
    variants: {
      orientation: {
        horizontal: "flex-row items-start",
        vertical: "flex-col",
      },
      variant: {
        alternate: "",
        default: "",
      },
    },
  }
);

export interface TimelineProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  activeIndex?: number;
  orientation?: Orientation;
  variant?: Variant;
}

export function Timeline(props: TimelineProps) {
  const {
    orientation = "vertical",
    variant = "default",
    activeIndex,
    render,
    className,
    ...rootProps
  } = props;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    items: new Map(),
  }));

  // kept: interior-mutability boundary (custom store with stable identity)
  const store = useMemo<Store>(
    () => ({
      getItemIndex: (id: string) => {
        const entries = Array.from(stateRef.current.items.entries());
        const sortedEntries = getSortedEntries(entries);
        return sortedEntries.findIndex(([key]) => key === id);
      },
      getNextItemStatus: (id: string, activeIndex?: number) => {
        const entries = Array.from(stateRef.current.items.entries());
        const sortedEntries = getSortedEntries(entries);

        const currentIndex = sortedEntries.findIndex(([key]) => key === id);
        if (currentIndex === -1 || currentIndex === sortedEntries.length - 1) {
          return;
        }

        const nextItemIndex = currentIndex + 1;
        return getItemStatus(nextItemIndex, activeIndex);
      },
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      onItemRegister: (id: string, ref: RefObject<ItemElement | null>) => {
        stateRef.current.items.set(id, ref);
        store.notify();
      },
      onItemUnregister: (id: string) => {
        stateRef.current.items.delete(id);
        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef]
  );

  const contextValue: TimelineContextValue = {
    activeIndex,
    orientation,
    variant,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-orientation": orientation,
        className: cn(timelineVariants({ className, orientation, variant })),
        role: "list",
      },
      rootProps
    ),
    render,
    state: {
      orientation,
      slot: "timeline",
      variant,
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <TimelineContext.Provider value={contextValue}>
        {element}
      </TimelineContext.Provider>
    </StoreContext.Provider>
  );
}

interface TimelineItemContextValue {
  id: string;
  isAlternateRight: boolean;
  status: Status;
}

const TimelineItemContext = createContext<TimelineItemContextValue | null>(
  null
);

function useTimelineItemContext(consumerName: string) {
  const context = useContext(TimelineItemContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ITEM_NAME}\``);
  }
  return context;
}

const timelineItemVariants = cva("relative flex", {
  compoundVariants: [
    {
      class: "gap-3",
      orientation: "vertical",
      variant: "default",
    },
    {
      class: "flex-col gap-3",
      orientation: "horizontal",
      variant: "default",
    },
    {
      class: "w-1/2 gap-3 pr-6 pb-12 last:pb-0",
      isAlternateRight: false,
      orientation: "vertical",
      variant: "alternate",
    },
    {
      class: "ml-auto w-1/2 flex-row-reverse gap-3 pb-12 pl-6 last:pb-0",
      isAlternateRight: true,
      orientation: "vertical",
      variant: "alternate",
    },
    {
      class: "grid min-w-0 grid-rows-[1fr_auto_1fr] gap-3",
      orientation: "horizontal",
      variant: "alternate",
    },
  ],
  defaultVariants: {
    isAlternateRight: false,
    orientation: "vertical",
    variant: "default",
  },
  variants: {
    isAlternateRight: {
      false: "",
      true: "",
    },
    orientation: {
      horizontal: "",
      vertical: "",
    },
    variant: {
      alternate: "",
      default: "",
    },
  },
});

interface TimelineItemProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function TimelineItem(props: TimelineItemProps) {
  const { render, className, id, ref, ...itemProps } = props;

  const { orientation, variant, activeIndex } = useTimelineContext(ITEM_NAME);
  const store = useStoreContext(ITEM_NAME);

  const instanceId = useId();
  const itemId = id ?? instanceId;
  const itemRef = useRef<ItemElement | null>(null);
  const composedRef = useComposedRefs(ref, itemRef);

  const itemIndex = useStore((state) => state.getItemIndex(itemId));

  const status: Status = getItemStatus(itemIndex, activeIndex);

  useIsomorphicLayoutEffect(() => {
    store.onItemRegister(itemId, itemRef);
    return () => {
      store.onItemUnregister(itemId);
    };
  }, [id, store]);

  const isAlternateRight = variant === "alternate" && itemIndex % 2 === 1;

  const itemContextValue: TimelineItemContextValue = {
    id: itemId,
    isAlternateRight,
    status,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-current": status === "active" ? "step" : undefined,
        className: cn(
          timelineItemVariants({
            className,
            isAlternateRight,
            orientation,
            variant,
          })
        ),
        id: itemId,
        ref: composedRef,
        role: "listitem",
      },
      itemProps
    ),
    render,
    state: {
      orientation,
      slot: "timeline-item",
      status,
      ...(isAlternateRight && { "alternate-right": "" }),
    },
  });

  return (
    <TimelineItemContext.Provider value={itemContextValue}>
      {element}
    </TimelineItemContext.Provider>
  );
}

const timelineContentVariants = cva("flex-1", {
  compoundVariants: [
    {
      class: "text-right",
      isAlternateRight: false,
      orientation: "vertical",
      variant: "alternate",
    },
    {
      class: "row-start-3 pt-2",
      isAlternateRight: false,
      orientation: "horizontal",
      variant: "alternate",
    },
    {
      class: "row-start-1 pb-2",
      isAlternateRight: true,
      orientation: "horizontal",
      variant: "alternate",
    },
  ],
  defaultVariants: {
    isAlternateRight: false,
    orientation: "vertical",
    variant: "default",
  },
  variants: {
    isAlternateRight: {
      false: "",
      true: "",
    },
    orientation: {
      horizontal: "",
      vertical: "",
    },
    variant: {
      alternate: "",
      default: "",
    },
  },
});

interface TimelineContentProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function TimelineContent(props: TimelineContentProps) {
  const { render, className, ...contentProps } = props;

  const { variant, orientation } = useTimelineContext(CONTENT_NAME);
  const { status, isAlternateRight } = useTimelineItemContext(CONTENT_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          timelineContentVariants({
            className,
            isAlternateRight,
            orientation,
            variant,
          })
        ),
      },
      contentProps
    ),
    render,
    state: {
      slot: "timeline-content",
      status,
    },
  });
}

const timelineDotVariants = cva(
  "relative z-10 flex size-[var(--timeline-dot-size)] shrink-0 items-center justify-center rounded-full border-2 bg-background",
  {
    compoundVariants: [
      {
        class:
          "absolute -right-[calc(var(--timeline-dot-size)/2)] bg-background",
        isAlternateRight: false,
        orientation: "vertical",
        variant: "alternate",
      },
      {
        class:
          "absolute -left-[calc(var(--timeline-dot-size)/2)] bg-background",
        isAlternateRight: true,
        orientation: "vertical",
        variant: "alternate",
      },
      {
        class: "row-start-2 bg-background",
        orientation: "horizontal",
        variant: "alternate",
      },
      {
        class: "border-primary bg-background",
        status: "completed",
        variant: "alternate",
      },
      {
        class: "border-primary bg-background",
        status: "active",
        variant: "alternate",
      },
    ],
    defaultVariants: {
      isAlternateRight: false,
      orientation: "vertical",
      status: "pending",
      variant: "default",
    },
    variants: {
      isAlternateRight: {
        false: "",
        true: "",
      },
      orientation: {
        horizontal: "",
        vertical: "",
      },
      status: {
        active: "border-field-track bg-field-range",
        completed: "border-field-track bg-field-range",
        pending: "border-field-track",
      },
      variant: {
        alternate: "",
        default: "",
      },
    },
  }
);

interface TimelineDotProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function TimelineDot(props: TimelineDotProps) {
  const { render, className, ...dotProps } = props;

  const { orientation, variant } = useTimelineContext(DOT_NAME);
  const { status, isAlternateRight } = useTimelineItemContext(DOT_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          timelineDotVariants({
            className,
            isAlternateRight,
            orientation,
            status,
            variant,
          })
        ),
      },
      dotProps
    ),
    render,
    state: {
      orientation,
      slot: "timeline-dot",
      status,
    },
  });
}

const timelineConnectorVariants = cva("absolute z-0", {
  compoundVariants: [
    {
      class:
        "start-[calc(var(--timeline-dot-size)/2-var(--timeline-connector-thickness)/2)] top-[calc(var(--timeline-dot-size)/2-var(--timeline-connector-thickness)/2)] h-[calc(100%+var(--timeline-gap))] w-[var(--timeline-connector-thickness)]",
      orientation: "vertical",
      variant: "default",
    },
    {
      class:
        "start-[var(--timeline-dot-size)] top-[calc(var(--timeline-dot-size)/2-var(--timeline-connector-thickness)/2)] h-[var(--timeline-connector-thickness)] w-[calc(100%+var(--timeline-gap)-var(--timeline-dot-size))]",
      orientation: "horizontal",
      variant: "default",
    },
    {
      class:
        "top-[calc(var(--timeline-dot-size)/2-var(--timeline-connector-thickness)/2)] -right-[calc(var(--timeline-connector-thickness)/2)] h-[calc(100%+var(--timeline-gap))] w-[var(--timeline-connector-thickness)]",
      isAlternateRight: false,
      orientation: "vertical",
      variant: "alternate",
    },
    {
      class:
        "top-[calc(var(--timeline-dot-size)/2-var(--timeline-connector-thickness)/2)] -left-[calc(var(--timeline-connector-thickness)/2)] h-[calc(100%+var(--timeline-gap))] w-[var(--timeline-connector-thickness)]",
      isAlternateRight: true,
      orientation: "vertical",
      variant: "alternate",
    },
    {
      class:
        "top-[calc(var(--timeline-dot-size)/2-var(--timeline-connector-thickness)/2)] left-3 row-start-2 h-[var(--timeline-connector-thickness)] w-[calc(100%+0.5rem)]",
      orientation: "horizontal",
      variant: "alternate",
    },
  ],
  defaultVariants: {
    isAlternateRight: false,
    isCompleted: false,
    orientation: "vertical",
    variant: "default",
  },
  variants: {
    isAlternateRight: {
      false: "",
      true: "",
    },
    isCompleted: {
      false: "bg-field-track",
      true: "bg-field-range",
    },
    orientation: {
      horizontal: "",
      vertical: "",
    },
    variant: {
      alternate: "",
      default: "",
    },
  },
});

interface TimelineConnectorProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  forceMount?: boolean;
}

export function TimelineConnector(props: TimelineConnectorProps) {
  const { render, forceMount, className, ...connectorProps } = props;

  const { orientation, variant, activeIndex } =
    useTimelineContext(CONNECTOR_NAME);
  const { id, status, isAlternateRight } =
    useTimelineItemContext(CONNECTOR_NAME);

  const nextItemStatus = useStore((state) =>
    state.getNextItemStatus(id, activeIndex)
  );

  const isLastItem = nextItemStatus === undefined;
  const isConnectorCompleted =
    nextItemStatus === "completed" || nextItemStatus === "active";

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-hidden": "true",
        className: cn(
          timelineConnectorVariants({
            className,
            isAlternateRight,
            isCompleted: isConnectorCompleted,
            orientation,
            variant,
          })
        ),
      },
      connectorProps
    ),
    render,
    state: {
      slot: "timeline-connector",
      ...(isConnectorCompleted && { completed: "" }),
      orientation,
      status,
    },
  });

  if (!forceMount && isLastItem) return null;

  return element;
}

interface TimelineHeaderProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function TimelineHeader(props: TimelineHeaderProps) {
  const { render, className, ...headerProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("flex flex-col gap-1", className),
      },
      headerProps
    ),
    render,
    state: {
      slot: "timeline-header",
    },
  });
}

interface TimelineTitleProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function TimelineTitle(props: TimelineTitleProps) {
  const { render, className, ...titleProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("font-semibold leading-none", className),
      },
      titleProps
    ),
    render,
    state: {
      slot: "timeline-title",
    },
  });
}

interface TimelineDescriptionProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function TimelineDescription(props: TimelineDescriptionProps) {
  const { render, className, ...descriptionProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("text-muted-foreground text-sm", className),
      },
      descriptionProps
    ),
    render,
    state: {
      slot: "timeline-description",
    },
  });
}

interface TimelineTimeProps
  extends ComponentProps<"time">,
    useRender.ComponentProps<"time"> {}

export function TimelineTime(props: TimelineTimeProps) {
  const { render, className, ...timeProps } = props;

  return useRender({
    defaultTagName: "time",
    props: mergeProps<"time">(
      {
        className: cn("text-muted-foreground text-xs", className),
      },
      timeProps
    ),
    render,
    state: {
      slot: "timeline-time",
    },
  });
}
