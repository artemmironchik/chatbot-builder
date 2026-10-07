"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import {
  type AriaRole,
  type ComponentProps,
  type CSSProperties,
  createContext,
  Fragment,
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Orientation, Side } from "~/ui/lib/ui-types";

import { cn } from "~/lib/cn";

const ROOT_NAME = "Marquee";
const CONTENT_NAME = "MarqueeContent";

type RootElement = HTMLDivElement;
type ContentElement = HTMLDivElement;

interface Dimensions {
  height: number;
  width: number;
}

interface ElementDimensions {
  contentSize: number;
  rootSize: number;
}

function createResizeObserverStore() {
  const listeners = new Set<() => void>();
  let observer: ResizeObserver | null = null;
  const elements = new Map<Element, Dimensions>();
  const refCounts = new Map<Element, number>();
  const isSupported = typeof ResizeObserver !== "undefined";
  let notificationScheduled = false;

  const snapshotCache = new WeakMap<
    Element,
    WeakMap<
      Element,
      { horizontal: ElementDimensions; vertical: ElementDimensions }
    >
  >();

  function notify() {
    if (notificationScheduled) return;
    notificationScheduled = true;
    queueMicrotask(() => {
      notificationScheduled = false;
      for (const callback of listeners) {
        callback();
      }
    });
  }

  function cleanup() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    elements.clear();
    refCounts.clear();
  }

  function subscribe(callback: () => void) {
    listeners.add(callback);
    return () => {
      listeners.delete(callback);
      if (listeners.size === 0) {
        cleanup();
      }
    };
  }

  function getSnapshot(
    rootElement: RootElement | null,
    contentElement: ContentElement | null,
    orientation: Orientation
  ): ElementDimensions | null {
    if (!(rootElement && contentElement)) return null;

    const rootDims = elements.get(rootElement);
    const contentDims = elements.get(contentElement);

    if (!(rootDims && contentDims)) return null;

    const rootSize =
      orientation === "vertical" ? rootDims.height : rootDims.width;
    const contentSize =
      orientation === "vertical" ? contentDims.height : contentDims.width;

    let rootCache = snapshotCache.get(rootElement);
    if (!rootCache) {
      rootCache = new WeakMap();
      snapshotCache.set(rootElement, rootCache);
    }

    let contentCache = rootCache.get(contentElement);
    if (!contentCache) {
      contentCache = {
        horizontal: { contentSize: -1, rootSize: -1 },
        vertical: { contentSize: -1, rootSize: -1 },
      };
      rootCache.set(contentElement, contentCache);
    }

    const cached = contentCache[orientation];
    if (cached.rootSize === rootSize && cached.contentSize === contentSize) {
      return cached;
    }

    const snapshot = { contentSize, rootSize };
    contentCache[orientation] = snapshot;
    return snapshot;
  }

  function observe(
    rootElement: RootElement | null,
    contentElement: Element | null
  ) {
    if (!(isSupported && rootElement && contentElement)) return;

    if (!observer) {
      observer = new ResizeObserver((entries) => {
        let hasChanged = false;

        for (const entry of entries) {
          const element = entry.target;
          const { width, height } = entry.contentRect;

          const currentData = elements.get(element);

          if (
            !currentData ||
            currentData.width !== width ||
            currentData.height !== height
          ) {
            elements.set(element, { height, width });
            hasChanged = true;
          }
        }

        if (hasChanged) {
          notify();
        }
      });
    }

    refCounts.set(rootElement, (refCounts.get(rootElement) ?? 0) + 1);
    refCounts.set(contentElement, (refCounts.get(contentElement) ?? 0) + 1);

    observer.observe(rootElement);
    observer.observe(contentElement);

    const rootRect = rootElement.getBoundingClientRect();
    const contentRect = contentElement.getBoundingClientRect();

    const rootData = { height: rootRect.height, width: rootRect.width };
    const contentData = {
      height: contentRect.height,
      width: contentRect.width,
    };

    elements.set(rootElement, rootData);
    elements.set(contentElement, contentData);

    if (
      rootData.width > 0 &&
      rootData.height > 0 &&
      contentData.width > 0 &&
      contentData.height > 0
    ) {
      notify();
    }
  }

  function unobserve(
    rootElement: RootElement | null,
    contentElement: Element | null
  ) {
    if (!(observer && rootElement && contentElement)) return;

    const rootCount = (refCounts.get(rootElement) ?? 1) - 1;
    const contentCount = (refCounts.get(contentElement) ?? 1) - 1;

    if (rootCount <= 0) {
      observer.unobserve(rootElement);
      elements.delete(rootElement);
      refCounts.delete(rootElement);
    } else {
      refCounts.set(rootElement, rootCount);
    }

    if (contentCount <= 0) {
      observer.unobserve(contentElement);
      elements.delete(contentElement);
      refCounts.delete(contentElement);
    } else {
      refCounts.set(contentElement, contentCount);
    }
  }

  return {
    getSnapshot,
    observe,
    subscribe,
    unobserve,
  };
}

const resizeObserverStore = createResizeObserverStore();

function useResizeObserverStore(
  rootRef: RefObject<RootElement | null>,
  contentRef: RefObject<ContentElement | null>,
  orientation: Orientation
): ElementDimensions | null {
  // kept: useSyncExternalStore subscribe stability contract
  const onSubscribe = useCallback(
    (callback: () => void) => resizeObserverStore.subscribe(callback),
    []
  );

  return useSyncExternalStore(
    onSubscribe,
    () =>
      resizeObserverStore.getSnapshot(
        rootRef.current,
        contentRef.current,
        orientation
      ),
    () =>
      resizeObserverStore.getSnapshot(
        rootRef.current,
        contentRef.current,
        orientation
      )
  );
}

interface MarqueeContextValue {
  autoFill: boolean;
  contentRef: RefObject<ContentElement | null>;
  loopCount: number;
  orientation: Orientation;
  paused: boolean;
  pauseOnHover: boolean;
  pauseOnKeyboard: boolean;
  reverse: boolean;
  rootRef: RefObject<RootElement | null>;

  side: Side;
  speed: number;
}

const MarqueeContext = createContext<MarqueeContextValue | null>(null);

function useMarqueeContext(consumerName: string) {
  const context = useContext(MarqueeContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}
export interface MarqueeProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  autoFill?: boolean;
  delay?: number;
  gap?: string | number;
  loopCount?: number;
  pauseOnHover?: boolean;
  pauseOnKeyboard?: boolean;
  reverse?: boolean;
  side?: Side;
  speed?: number;
}
export function Marquee(props: MarqueeProps) {
  const {
    side = "left",

    speed = 50,
    delay = 0,
    loopCount = 0,
    gap = "1rem",
    render,
    autoFill = false,
    pauseOnHover = false,
    pauseOnKeyboard = false,
    reverse = false,
    className,
    style: styleProp,
    ref,
    ...marqueeProps
  } = props;

  const orientation: Orientation =
    side === "top" || side === "bottom" ? "vertical" : "horizontal";

  const rootRef = useRef<RootElement>(null);
  const contentRef = useRef<ContentElement>(null);
  const composedRef = useComposedRefs(ref, rootRef);

  const [paused, setPaused] = useState(false);

  const onKeyDown = (event: KeyboardEvent) => {
    if (pauseOnKeyboard && event.key === " ") {
      event.preventDefault();
      setPaused((prev) => !prev);
    }
  };

  const dimensions = useResizeObserverStore(rootRef, contentRef, orientation);

  const safeSpeed = Math.max(0.001, speed);
  let duration: number;
  if (dimensions) {
    const { rootSize, contentSize } = dimensions;

    if (autoFill) {
      const multiplier =
        contentSize < rootSize ? Math.ceil(rootSize / contentSize) : 1;
      duration = (contentSize * multiplier) / safeSpeed;
    } else {
      duration =
        contentSize < rootSize ? rootSize / safeSpeed : contentSize / safeSpeed;
    }
  } else {
    const defaultDistance = autoFill ? 1000 : 2000;
    duration = defaultDistance / safeSpeed;
  }

  const style = {
    "--marquee-delay": `${delay}s`,
    "--marquee-duration": `${duration}s`,
    "--marquee-gap": gap,
    "--marquee-loop-count":
      loopCount === 0 || loopCount === Number.POSITIVE_INFINITY
        ? "infinite"
        : loopCount.toString(),
    ...styleProp,
  } as CSSProperties;

  const contextValue: MarqueeContextValue = {
    autoFill,
    contentRef,
    loopCount,
    orientation,
    paused,
    pauseOnHover,
    pauseOnKeyboard,
    reverse,
    rootRef,
    side,
    speed,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-live": "off",
        className: cn(
          "relative flex overflow-hidden motion-reduce:animate-none",
          orientation === "vertical" && "h-full flex-col",
          orientation === "horizontal" && "w-full",
          paused && "**:paused",
          pauseOnHover && "group",
          pauseOnKeyboard &&
            "focus-visible:focus-ring rounded-md focus-visible:border-ring",
          className
        ),
        onKeyDown: pauseOnKeyboard ? onKeyDown : undefined,
        ref: composedRef,
        role: "marquee" as AriaRole,
        style,
        tabIndex: pauseOnKeyboard ? 0 : undefined,
      },
      marqueeProps
    ),
    render,
    state: {
      orientation,
      slot: "marquee",
    },
  });

  return (
    <MarqueeContext.Provider value={contextValue}>
      <div className="grid" data-slot="marquee-wrapper">
        {element}
      </div>
    </MarqueeContext.Provider>
  );
}

const marqueeContentVariants = cva(
  "flex min-w-full shrink-0 gap-(--marquee-gap)",
  {
    defaultVariants: {
      pauseOnHover: false,
      reverse: false,
      side: "left",
    },
    variants: {
      pauseOnHover: {
        false: "",
        true: "group-hover:[animation-play-state:paused]",
      },
      reverse: {
        false: "",
        true: "[animation-direction:reverse]",
      },
      side: {
        bottom: "min-h-full min-w-auto animate-marquee-down flex-col",
        left: "animate-marquee-left",
        right: "animate-marquee-right",
        top: "min-h-full min-w-auto animate-marquee-up flex-col",
      },
    },
  }
);

interface MarqueeContentProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}
export function MarqueeContent(props: MarqueeContentProps) {
  const {
    className,
    render,
    ref,
    children,
    style: styleProp,
    ...contentProps
  } = props;

  const context = useMarqueeContext(CONTENT_NAME);
  const composedRef = useComposedRefs(ref, context.contentRef);

  const isVertical = context.orientation === "vertical";

  const dimensions = useResizeObserverStore(
    context.rootRef,
    context.contentRef,
    context.orientation
  );

  useEffect(() => {
    if (context.rootRef.current && context.contentRef.current) {
      resizeObserverStore.observe(
        context.rootRef.current,
        context.contentRef.current
      );

      return () => {
        resizeObserverStore.unobserve(
          context.rootRef.current,
          context.contentRef.current
        );
      };
    }
  }, [context.rootRef, context.contentRef]);

  let multiplier = 1;
  if (context.autoFill && dimensions) {
    const { rootSize, contentSize } = dimensions;
    if (contentSize !== 0 && contentSize < rootSize) {
      multiplier = Math.ceil(rootSize / contentSize);
    }
  }

  const onMultipliedChildrenRender = (count: number) =>
    Array.from({ length: Math.max(0, count) }).map((_, i) => (
      <Fragment key={i}>{children}</Fragment>
    ));

  const style = {
    ...styleProp,
    animationDelay: "var(--marquee-delay)",
    animationDirection: context.reverse ? "reverse" : "normal",
    animationDuration: "var(--marquee-duration)",
    animationIterationCount: "var(--marquee-loop-count)",
  };

  const contentClassName = cn(
    marqueeContentVariants({
      className,
      pauseOnHover: context.pauseOnHover,
      reverse: context.reverse,
      side: context.side,
    }),
    isVertical && "flex-col",
    isVertical ? "mb-(--marquee-gap)" : "mr-(--marquee-gap)"
  );

  const innerContent = (
    <>
      <div
        className={cn(
          "flex shrink-0 gap-(--marquee-gap)",
          isVertical && "flex-col"
        )}
        ref={composedRef}
      >
        {children}
      </div>
      {onMultipliedChildrenRender(multiplier - 1)}
    </>
  );

  const visibleElement = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: innerContent,
        className: contentClassName,
        style,
      },
      contentProps
    ),
    render,
    state: {
      orientation: context.orientation,
      slot: "marquee-content",
    },
  });

  return (
    <>
      {visibleElement}
      <div
        aria-hidden="true"
        role="presentation"
        {...contentProps}
        className={cn(
          marqueeContentVariants({
            pauseOnHover: context.pauseOnHover,
            reverse: context.reverse,
            side: context.side,
          }),
          isVertical && "flex-col"
        )}
        style={style}
      >
        {onMultipliedChildrenRender(multiplier)}
      </div>
    </>
  );
}

interface MarqueeItemProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}
export function MarqueeItem({
  className,
  render,
  ...itemProps
}: MarqueeItemProps) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      { className: cn("shrink-0", className) },
      itemProps
    ),
    render,
    state: { slot: "marquee-item" },
  });
}

interface MarqueeEdgeProps
  extends VariantProps<typeof marqueeEdgeVariants>,
    ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

const marqueeEdgeVariants = cva("pointer-events-none absolute z-10", {
  compoundVariants: [
    {
      className: "w-1/4",
      side: ["left", "right"],
      size: "default",
    },
    {
      className: "w-1/6",
      side: ["left", "right"],
      size: "sm",
    },
    {
      className: "w-1/3",
      side: ["left", "right"],
      size: "lg",
    },
    {
      className: "h-1/4",
      side: ["top", "bottom"],
      size: "default",
    },
    {
      className: "h-1/6",
      side: ["top", "bottom"],
      size: "sm",
    },
    {
      className: "h-1/3",
      side: ["top", "bottom"],
      size: "lg",
    },
  ],
  defaultVariants: {
    size: "default",
  },
  variants: {
    side: {
      bottom:
        "bottom-0 left-0 w-full bg-linear-to-t from-background to-transparent",
      left: "top-0 left-0 h-full bg-linear-to-r from-background to-transparent",
      right:
        "top-0 right-0 h-full bg-linear-to-l from-background to-transparent",
      top: "top-0 left-0 w-full bg-linear-to-b from-background to-transparent",
    },
    size: {
      default: "",
      lg: "",
      sm: "",
    },
  },
});
export function MarqueeEdge({
  side,
  size,
  className,
  render,
  ...edgeProps
}: MarqueeEdgeProps) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      { className: cn(marqueeEdgeVariants({ className, side, size })) },
      edgeProps
    ),
    render,
    state: {
      size: size ?? "default",
      slot: "marquee-edge",
    },
  });
}
