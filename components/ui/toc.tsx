"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "Toc";
const LIST_NAME = "TocList";
const ITEM_NAME = "TocItem";
const INDICATOR_NAME = "TocIndicator";

const BASE_OFFSET = 8;

function getLineOffset(depth: number): number {
  if (depth <= 2) return BASE_OFFSET;
  if (depth === 3) return 8 + BASE_OFFSET;
  return 16 + BASE_OFFSET;
}

function getItemOffset(depth: number): number {
  if (depth <= 2) return 12 + BASE_OFFSET;
  if (depth === 3) return 24 + BASE_OFFSET;
  return 36 + BASE_OFFSET;
}

export type TocItemData = {
  id: string;
  title: string;
  depth: number;
};

export type TocVariant = "svg" | "line" | "dot";
export type TocHighlight = "single" | "range";

type LinkElement = HTMLAnchorElement;

function getDefaultScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "smooth";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

interface StoreState {
  firstVisibleId: string;
  furthestIndex: number;
  lastVisibleId: string;
  version: number;
  visibleIds: Set<string>;
}

interface Store {
  bumpVersion: () => void;
  getState: () => StoreState;
  notify: () => void;
  setVisible: (
    visible: Set<string>,
    firstId: string,
    lastId: string,
    indexById: Map<string, number>
  ) => void;
  subscribe: (callback: () => void) => () => void;
}

function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const v of a) {
    if (!b.has(v)) return false;
  }
  return true;
}

const StoreContext = createContext<Store | null>(null);

function useStore<T>(selector: (state: StoreState) => T): T {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error(`\`useStore\` must be used within \`${ROOT_NAME}\``);
  }
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

interface TocContextValue {
  highlight: TocHighlight;
  indexById: Map<string, number>;
  items: TocItemData[];
  listRef: RefObject<HTMLDivElement | null>;
  offset: number;
  onScrollToHeading: (id: string) => void;
  scrollBehavior: ScrollBehavior;
  scrollContainer: HTMLElement | null;
  variant: TocVariant;
}

const TocContext = createContext<TocContextValue | null>(null);

function useTocContext(consumerName: string) {
  const context = useContext(TocContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface TocProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  defaultValue?: string;
  highlight?: TocHighlight;
  items: TocItemData[];
  offset?: number;
  onValueChange?: (id: string) => void;
  rootMargin?: string;
  scope?: HTMLElement | null;
  scrollBehavior?: ScrollBehavior;
  scrollContainer?: HTMLElement | null;
  threshold?: number | number[];
  value?: string;
  variant?: TocVariant;
}

export function Toc(props: TocProps) {
  const {
    items,
    offset = 80,
    rootMargin,
    threshold = 0,
    scrollBehavior = getDefaultScrollBehavior(),
    scrollContainer = null,
    value,
    defaultValue,
    onValueChange,
    variant = "svg",
    highlight: highlightProp,
    scope = null,
    render,
    className,
    children,
    ...rootProps
  } = props;

  const highlight: TocHighlight =
    highlightProp ?? (variant === "dot" ? "single" : "range");

  // kept: identity-as-cache-key for subscribers that use indexById as effect dep
  const indexById = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((item, i) => map.set(item.id, i));
    return map;
  }, [items]);

  const stateRef = useLazyRef<StoreState>(() => {
    const initial = value ?? defaultValue ?? "";
    return {
      firstVisibleId: initial,
      furthestIndex: -1,
      lastVisibleId: initial,
      version: 0,
      visibleIds: initial ? new Set([initial]) : new Set(),
    };
  });
  const listenersRef = useLazyRef(() => new Set<() => void>());
  const onValueChangeRef = useAsRef(onValueChange);

  // kept: useSyncExternalStore store identity stability contract
  const store = useMemo<Store>(
    () => ({
      bumpVersion: () => {
        stateRef.current.version += 1;
        store.notify();
      },
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setVisible: (visible, firstId, lastId, idxMap) => {
        const s = stateRef.current;
        if (
          s.firstVisibleId === firstId &&
          s.lastVisibleId === lastId &&
          setsEqual(s.visibleIds, visible)
        ) {
          return;
        }
        s.visibleIds = visible;
        s.firstVisibleId = firstId;
        s.lastVisibleId = lastId;
        if (lastId) {
          const idx = idxMap.get(lastId) ?? -1;
          if (idx > s.furthestIndex) s.furthestIndex = idx;
        }
        if (firstId) onValueChangeRef.current?.(firstId);
        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef, onValueChangeRef]
  );

  useIsomorphicLayoutEffect(() => {
    if (value === undefined) return;
    const s = stateRef.current;
    if (s.firstVisibleId === value) return;
    s.visibleIds = new Set([value]);
    s.firstVisibleId = value;
    s.lastVisibleId = value;
    store.notify();
  }, [value, store, stateRef]);

  const listRef = useRef<HTMLDivElement>(null);
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const findHeading = useCallback(
    // kept: stable identity for IntersectionObserver effect (avoids re-observe)
    (id: string): HTMLElement | null => {
      if (scope) {
        return scope.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`);
      }
      return document.getElementById(id);
    },
    [scope]
  );

  const onScrollToHeading = useCallback(
    // kept: stable identity for context consumer effects
    (id: string) => {
      const single = new Set([id]);
      const heading = findHeading(id);
      if (!heading) {
        store.setVisible(single, id, id, indexById);
        return;
      }

      isScrollingRef.current = true;
      store.setVisible(single, id, id, indexById);

      if (scrollContainer) {
        const containerRect = scrollContainer.getBoundingClientRect();
        const headingRect = heading.getBoundingClientRect();
        scrollContainer.scrollTo({
          behavior: scrollBehavior,
          top:
            headingRect.top -
            containerRect.top +
            scrollContainer.scrollTop -
            offset,
        });
      } else {
        window.scrollTo({
          behavior: scrollBehavior,
          top: heading.getBoundingClientRect().top + window.scrollY - offset,
        });
      }

      if (scrollTimeoutRef.current !== null) {
        clearTimeout(scrollTimeoutRef.current);
      }
      scrollTimeoutRef.current = window.setTimeout(() => {
        isScrollingRef.current = false;
      }, 500);

      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `#${id}`);
      }
    },
    [scrollContainer, offset, scrollBehavior, store, indexById, findHeading]
  );

  useIsomorphicLayoutEffect(() => {
    if (items.length === 0) return;

    const observerRootMargin = rootMargin ?? `-${offset}px 0px 0px 0px`;

    const recompute = () => {
      const rootBox = scrollContainer
        ? scrollContainer.getBoundingClientRect()
        : { bottom: window.innerHeight, top: 0 };
      const rootTop = rootBox.top + offset;
      const rootBottom = rootBox.bottom;

      // Single forward pass: read each heading rect once.
      const tops: (number | null)[] = new Array(items.length);
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item) {
          tops[i] = null;
          continue;
        }
        const el = findHeading(item.id);
        tops[i] = el ? el.getBoundingClientRect().top : null;
      }

      const newVisible = new Set<string>();

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item) continue;
        const top = tops[i];
        if (top == null) continue;

        let bottom = Number.POSITIVE_INFINITY;
        for (let j = i + 1; j < items.length; j++) {
          const nextTop = tops[j];
          if (nextTop != null) {
            bottom = nextTop;
            break;
          }
        }

        if (top < rootBottom && bottom > rootTop) {
          newVisible.add(item.id);
        }
      }

      if (newVisible.size === 0) {
        let bestId = "";
        let bestTop = Number.NEGATIVE_INFINITY;
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (!item) continue;
          const top = tops[i];
          if (top == null) continue;
          if (top <= rootTop && top > bestTop) {
            bestTop = top;
            bestId = item.id;
          }
        }
        if (bestId) newVisible.add(bestId);
      }

      let firstIdx = Number.POSITIVE_INFINITY;
      let lastIdx = -1;
      let firstId = "";
      let lastId = "";
      for (const id of newVisible) {
        const idx = indexById.get(id) ?? -1;
        if (idx < 0) continue;
        if (idx < firstIdx) {
          firstIdx = idx;
          firstId = id;
        }
        if (idx > lastIdx) {
          lastIdx = idx;
          lastId = id;
        }
      }

      store.setVisible(newVisible, firstId, lastId, indexById);
    };

    const observer = new IntersectionObserver(
      () => {
        if (isScrollingRef.current) return;
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
        }
        rafIdRef.current = requestAnimationFrame(recompute);
      },
      {
        root: scrollContainer,
        rootMargin: observerRootMargin,
        threshold,
      }
    );

    for (const item of items) {
      const el = findHeading(item.id);
      if (el) observer.observe(el);
    }

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
    }
    rafIdRef.current = requestAnimationFrame(recompute);

    return () => {
      observer.disconnect();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      if (scrollTimeoutRef.current !== null) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [
    items,
    offset,
    rootMargin,
    threshold,
    scrollContainer,
    store,
    indexById,
    findHeading,
  ]);

  const firstVisibleId = useSyncExternalStore(
    store.subscribe,
    () => stateRef.current.firstVisibleId,
    () => stateRef.current.firstVisibleId
  );

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!(firstVisibleId && list)) return;
    if (list.scrollHeight <= list.clientHeight) return;

    const el = list.querySelector<HTMLElement>(
      `[data-tocitem="${CSS.escape(firstVisibleId)}"]`
    );
    if (!el) return;

    const above = el.offsetTop < list.scrollTop;
    const below =
      el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight;
    if (above || below) {
      el.scrollIntoView({ behavior: scrollBehavior, block: "nearest" });
    }
  }, [firstVisibleId, scrollBehavior]);

  const contextValue: TocContextValue = {
    highlight,
    indexById,
    items,
    listRef,
    offset,
    onScrollToHeading,
    scrollBehavior,
    scrollContainer,
    variant,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children,
        className: cn("relative", className),
      },
      rootProps
    ),
    render,
    state: { slot: "toc" },
  });

  return (
    <StoreContext.Provider value={store}>
      <TocContext.Provider value={contextValue}>{element}</TocContext.Provider>
    </StoreContext.Provider>
  );
}

interface TocListProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function TocList(props: TocListProps) {
  const { render, className, ref, ...rest } = props;
  const { listRef, variant } = useTocContext(LIST_NAME);
  const store = useContext(StoreContext);
  const composedRef = useComposedRefs(ref, listRef);

  useIsomorphicLayoutEffect(() => {
    const el = listRef.current;
    if (!(el && store)) return;
    const ro = new ResizeObserver(() => store.bumpVersion());
    ro.observe(el);
    return () => ro.disconnect();
  }, [listRef, store]);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          // Layout & Size
          "relative flex flex-col",
          // Shape & Border
          variant !== "svg" && "border-foreground/10 border-s",
          // Typography
          "text-sm",
          className
        ),
        ref: composedRef,
      },
      rest
    ),
    render,
    state: { slot: "toc-list", variant },
  });
}

interface TocItemProps
  extends ComponentProps<"a">,
    useRender.ComponentProps<"a"> {
  depth?: number;
  value: string;
}

export function TocItem(props: TocItemProps) {
  const {
    value,
    depth = 2,
    onClick,
    children,
    render,
    className,
    style,
    ...rest
  } = props;
  const { items, indexById, onScrollToHeading, variant, highlight } =
    useTocContext(ITEM_NAME);
  const visibleIds = useStore((s) => s.visibleIds);
  const firstVisibleId = useStore((s) => s.firstVisibleId);
  const isActive =
    highlight === "single" ? firstVisibleId === value : visibleIds.has(value);

  const itemIndex = indexById.get(value) ?? -1;
  const offset = getLineOffset(depth);
  const prevItem = itemIndex > 0 ? items[itemIndex - 1] : undefined;
  const nextItem =
    itemIndex + 1 < items.length ? items[itemIndex + 1] : undefined;
  const upperOffset = prevItem ? getLineOffset(prevItem.depth) : offset;
  const lowerOffset = nextItem ? getLineOffset(nextItem.depth) : offset;

  function onLinkClick(event: ReactMouseEvent<LinkElement>) {
    event.preventDefault();
    onClick?.(event);
    onScrollToHeading(value);
  }

  const isSvg = variant === "svg";
  const hasUpperCurve = isSvg && offset !== upperOffset;
  const hasLowerCurve = isSvg && offset !== lowerOffset;

  const curveWidth = Math.abs(upperOffset - offset);
  const curveStart = Math.min(offset, upperOffset);

  const itemStyle = isSvg
    ? { paddingInlineStart: getItemOffset(depth), ...style }
    : style;

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        "aria-current": isActive ? "location" : undefined,
        children: isSvg ? (
          <>
            {hasUpperCurve && (
              <svg
                aria-hidden="true"
                className="absolute -top-1.5 -z-1"
                style={{
                  height: 12,
                  insetInlineStart: curveStart,
                  width: curveWidth + 1,
                }}
                viewBox={`${curveStart} 0 ${curveWidth} 12`}
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  className="stroke-foreground/10"
                  d={`M ${upperOffset} 0 C ${upperOffset} 8 ${offset} 4 ${offset} 12`}
                  fill="none"
                  strokeWidth="1"
                />
              </svg>
            )}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-y-0 -z-1 w-px bg-foreground/10",
                hasUpperCurve && "top-1.5",
                hasLowerCurve && "bottom-1.5"
              )}
              style={{ insetInlineStart: offset }}
            />
            {children}
          </>
        ) : (
          children
        ),
        className: cn(
          // Layout & Size
          "group relative block scroll-m-4 py-1.5",
          // Layout first/last
          "first:pt-0 last:pb-0",
          // Typography
          "wrap-anywhere text-muted-foreground",
          // Transitions
          "transition-colors",
          // Hover state
          "hover:text-foreground",
          // Active state
          "data-[state=active]:text-foreground",
          // Focus state
          "rounded-sm outline-none focus-visible:underline",
          // Depth padding for line/dot variants
          !isSvg && depth <= 2 && "ps-3",
          !isSvg && depth === 3 && "ps-6",
          !isSvg && depth >= 4 && "ps-8",
          className
        ),
        href: `#${value}`,
        onClick: onLinkClick,
        style: itemStyle,
      },
      rest
    ),
    render,
    state: {
      depth,
      slot: "toc-item",
      state: isActive ? "active" : "inactive",
      tocitem: value,
    },
  });
}

interface ComputedIndicator {
  d: string;
  height: number;
  positions: [top: number, bottom: number, x: number][];
  width: number;
}

type ItemBounds = { bottom: number; top: number };

interface TocIndicatorProps
  extends Omit<ComponentProps<"div">, "style">,
    useRender.ComponentProps<"div"> {}

export function TocIndicator(props: TocIndicatorProps) {
  const { render, className, ...rest } = props;
  const { listRef, items, indexById, variant, highlight } =
    useTocContext(INDICATOR_NAME);
  const firstId = useStore((s) => s.firstVisibleId);
  const lastIdRaw = useStore((s) => s.lastVisibleId);
  const lastId = highlight === "single" ? firstId : lastIdRaw;
  const version = useStore((s) => s.version);

  const [svgGeometry, setSvgGeometry] = useState<ComputedIndicator | null>(
    null
  );
  const [itemBounds, setItemBounds] = useState<Map<string, ItemBounds> | null>(
    null
  );

  useIsomorphicLayoutEffect(() => {
    const container = listRef.current;
    if (!container || container.clientHeight === 0 || items.length === 0) {
      setSvgGeometry(null);
      setItemBounds(null);
      return;
    }

    if (variant === "svg") {
      let w = 0;
      let h = 0;
      let d = "";
      const positions: [number, number, number][] = [];

      for (const item of items) {
        const element = container.querySelector<HTMLElement>(
          `[data-tocitem="${CSS.escape(item.id)}"]`
        );
        if (!element) continue;

        const styles = getComputedStyle(element);
        const x = getLineOffset(item.depth) + 0.5;
        const top = element.offsetTop + Number.parseFloat(styles.paddingTop);
        const bottom =
          element.offsetTop +
          element.clientHeight -
          Number.parseFloat(styles.paddingBottom);

        w = Math.max(x + 8, w);
        h = Math.max(h, bottom);

        const prev = positions.at(-1);
        if (prev) {
          const [, upperBottom, upperX] = prev;
          d += ` C ${upperX} ${top - 4} ${x} ${upperBottom + 4} ${x} ${top} L${x} ${bottom}`;
        } else {
          d += ` M${x} ${top} L${x} ${bottom}`;
        }

        positions.push([top, bottom, x]);
      }

      setSvgGeometry({ d, height: h, positions, width: w });
      setItemBounds(null);
      return;
    }

    const bounds = new Map<string, ItemBounds>();
    for (const item of items) {
      const el = container.querySelector<HTMLElement>(
        `[data-tocitem="${CSS.escape(item.id)}"]`
      );
      if (!el) continue;
      const styles = getComputedStyle(el);
      const top = el.offsetTop + Number.parseFloat(styles.paddingTop);
      const bottom =
        el.offsetTop +
        el.clientHeight -
        Number.parseFloat(styles.paddingBottom);
      bounds.set(item.id, { bottom, top });
    }
    setItemBounds(bounds);
    setSvgGeometry(null);
  }, [items, version, listRef, variant]);

  const baseClass = "pointer-events-none absolute";

  // kept: branchy compute over geometry/bounds; identity-as-cache-key for JSX subtree
  const { finalClass, style, children } = useMemo<{
    children: ReactNode;
    finalClass: string;
    style: CSSProperties;
  }>(() => {
    if (variant === "svg") {
      if (!svgGeometry) {
        return {
          children: null,
          finalClass: cn(baseClass, "inset-s-0 top-0", className),
          style: { display: "none" },
        };
      }
      const firstIdx = firstId ? (indexById.get(firstId) ?? -1) : -1;
      const lastIdx = lastId ? (indexById.get(lastId) ?? -1) : -1;
      const first = firstIdx >= 0 ? svgGeometry.positions[firstIdx] : undefined;
      const last = lastIdx >= 0 ? svgGeometry.positions[lastIdx] : undefined;
      const trackTop = first ? first[0] : 0;
      const trackBottom = last ? last[1] : 0;
      return {
        children: (
          <svg
            aria-hidden="true"
            className="absolute transition-[clip-path] duration-300"
            style={{
              clipPath:
                "polygon(0 var(--track-top, 0), 100% var(--track-top, 0), 100% var(--track-bottom, 0), 0 var(--track-bottom, 0))",
              height: svgGeometry.height,
              width: svgGeometry.width,
            }}
            viewBox={`0 0 ${svgGeometry.width} ${svgGeometry.height}`}
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              className="stroke-foreground"
              d={svgGeometry.d}
              fill="none"
              strokeWidth="1"
            />
          </svg>
        ),
        finalClass: cn(baseClass, "inset-s-0 top-0", className),
        style: {
          height: svgGeometry.height,
          width: svgGeometry.width,
          ["--track-top" as string]: `${trackTop}px`,
          ["--track-bottom" as string]: `${trackBottom}px`,
        },
      };
    }

    if (variant === "dot") {
      const first = firstId ? itemBounds?.get(firstId) : undefined;
      const visible = Boolean(first);
      const y = first ? (first.top + first.bottom) / 2 : 0;
      return {
        children: null,
        finalClass: cn(
          baseClass,
          "top-0 size-2 rounded-full bg-foreground",
          "transition-[transform,opacity] duration-300",
          className
        ),
        style: {
          insetInlineStart: -4,
          opacity: visible ? 1 : 0,
          transform: `translateY(${y - 4}px)`,
        },
      };
    }

    const first = firstId ? itemBounds?.get(firstId) : undefined;
    const last = lastId ? itemBounds?.get(lastId) : undefined;
    const visible = Boolean(first && last);
    const top = first ? first.top : 0;
    const bottom = last ? last.bottom : 0;
    return {
      children: null,
      finalClass: cn(
        baseClass,
        "inset-y-0 left-0 w-px bg-foreground",
        "transition-[clip-path,opacity] duration-300",
        className
      ),
      style: {
        clipPath: `polygon(0 ${top}px, 100% ${top}px, 100% ${bottom}px, 0 ${bottom}px)`,
        opacity: visible ? 1 : 0,
      },
    };
  }, [variant, svgGeometry, itemBounds, firstId, lastId, indexById, className]);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-hidden": true,
        children,
        className: finalClass,
        style,
      },
      rest
    ),
    render,
    state: { slot: "toc-indicator", variant },
  });
}

export function useTocFromHeadings(options?: { levels?: number[] }) {
  const levelsKey = (options?.levels ?? [2, 3]).join(",");
  const [items, setItems] = useState<TocItemData[]>([]);
  const [scope, setScope] = useState<HTMLElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!scope) return;

    const levels = levelsKey.split(",").map(Number);
    const selector = levels.map((l) => `h${l}`).join(",");

    const collect = () => {
      const next: TocItemData[] = [];
      const els = scope.querySelectorAll<HTMLElement>(selector);
      for (const el of els) {
        if (!el.id) continue;
        const ignore = el.closest("[data-toc-ignore]");
        if (ignore && scope.contains(ignore)) continue;
        next.push({
          depth: Number(el.tagName.slice(1)),
          id: el.id,
          title: el.textContent?.trim() ?? "",
        });
      }
      setItems((prev) => {
        if (prev.length !== next.length) return next;
        for (let i = 0; i < prev.length; i++) {
          const a = prev[i];
          const b = next[i];
          if (!(a && b) || a.id !== b.id || a.title !== b.title) {
            return next;
          }
        }
        return prev;
      });
    };

    collect();
    const mo = new MutationObserver(collect);
    mo.observe(scope, {
      characterData: true,
      childList: true,
      subtree: true,
    });
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) collect();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      mo.disconnect();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [scope, levelsKey]);

  return { items, ref: setScope, scope };
}
