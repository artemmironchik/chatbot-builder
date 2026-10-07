"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  createContext,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  useContext,
  useEffectEvent,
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

const ROOT_NAME = "ScrollSpy";
const NAV_NAME = "ScrollSpyNav";
const LINK_NAME = "ScrollSpyLink";
const VIEWPORT_NAME = "ScrollSpyViewport";
const SECTION_NAME = "ScrollSpySection";

type LinkElement = HTMLAnchorElement;
type SectionElement = HTMLDivElement;

function getDefaultScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "smooth";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

interface StoreState {
  value: string;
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

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

interface ScrollSpyContextValue {
  isScrollingRef: RefObject<boolean>;
  offset: number;
  onScrollToSection: (sectionId: string) => void;
  onSectionRegister: (id: string, element: SectionElement) => void;
  onSectionUnregister: (id: string) => void;
  orientation: Orientation;
  scrollBehavior: ScrollBehavior;
  scrollContainer: HTMLElement | null;
}

const ScrollSpyContext = createContext<ScrollSpyContextValue | null>(null);

function useScrollSpyContext(consumerName: string) {
  const context = useContext(ScrollSpyContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}
export interface ScrollSpyProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  defaultValue?: string;
  offset?: number;
  onValueChange?: (value: string) => void;
  orientation?: Orientation;
  rootMargin?: string;
  scrollBehavior?: ScrollBehavior;
  scrollContainer?: HTMLElement | null;
  threshold?: number | number[];
  value?: string;
}
export function ScrollSpy(props: ScrollSpyProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    rootMargin,
    threshold = 0.1,
    offset = 0,
    scrollBehavior = getDefaultScrollBehavior(),
    scrollContainer = null,
    orientation = "horizontal",
    render,
    className,
    ...rootProps
  } = props;

  const stateRef = useLazyRef<StoreState>(() => ({
    value: value ?? defaultValue ?? "",
  }));
  const listenersRef = useLazyRef(() => new Set<() => void>());
  const onValueChangeRef = useAsRef(onValueChange);

  // kept: useSyncExternalStore store identity stability contract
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

        stateRef.current[key] = value;

        if (key === "value") {
          onValueChangeRef.current?.(value);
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

  const sectionMapRef = useRef(new Map<string, Element>());
  const isScrollingRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const isMountedRef = useRef(false);
  const scrollTimeoutRef = useRef<number | null>(null);

  function onSectionRegister(id: string, element: SectionElement) {
    sectionMapRef.current.set(id, element);
  }

  function onSectionUnregister(id: string) {
    sectionMapRef.current.delete(id);
  }

  function onScrollToSection(sectionId: string) {
    const section = scrollContainer
      ? scrollContainer.querySelector(`#${sectionId}`)
      : document.getElementById(sectionId);

    if (!section) {
      store.setState("value", sectionId);
      return;
    }

    // Set flag to prevent observer from firing during programmatic scroll
    isScrollingRef.current = true;
    store.setState("value", sectionId);

    if (scrollContainer) {
      const containerRect = scrollContainer.getBoundingClientRect();
      const sectionRect = section.getBoundingClientRect();
      const scrollTop = scrollContainer.scrollTop;
      const offsetPosition =
        sectionRect.top - containerRect.top + scrollTop - offset;

      scrollContainer.scrollTo({
        behavior: scrollBehavior,
        top: offsetPosition,
      });
    } else {
      const sectionPosition = section.getBoundingClientRect().top;
      const offsetPosition = sectionPosition + window.scrollY - offset;

      window.scrollTo({
        behavior: scrollBehavior,
        top: offsetPosition,
      });
    }

    if (scrollTimeoutRef.current !== null) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = window.setTimeout(() => {
      isScrollingRef.current = false;
    }, 500);
  }

  const onScrollToSectionEvent = useEffectEvent((sectionId: string) => {
    onScrollToSection(sectionId);
  });

  useIsomorphicLayoutEffect(() => {
    const currentValue = value ?? defaultValue;
    if (currentValue === undefined) return;

    if (!isMountedRef.current) {
      isMountedRef.current = true;
      store.setState("value", currentValue);
      return;
    }

    onScrollToSectionEvent(currentValue);
  }, [value]);

  useIsomorphicLayoutEffect(() => {
    const sectionMap = sectionMapRef.current;
    if (sectionMap.size === 0) return;

    const observerRootMargin = rootMargin ?? `${-offset}px 0px -70% 0px`;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isScrollingRef.current) return;

        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
        }

        rafIdRef.current = requestAnimationFrame(() => {
          const intersecting = entries.filter((entry) => entry.isIntersecting);

          if (intersecting.length === 0) return;

          const topmost = intersecting.reduce((prev, curr) =>
            curr.boundingClientRect.top < prev.boundingClientRect.top
              ? curr
              : prev
          );

          const id = topmost.target.id;
          if (id && sectionMap.has(id)) {
            store.setState("value", id);
          }
        });
      },
      {
        root: scrollContainer,
        rootMargin: observerRootMargin,
        threshold,
      }
    );

    for (const element of sectionMap.values()) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      if (scrollTimeoutRef.current !== null) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [offset, rootMargin, threshold, scrollContainer]);

  const contextValue: ScrollSpyContextValue = {
    isScrollingRef,
    offset,
    onScrollToSection,
    onSectionRegister,
    onSectionUnregister,
    orientation,
    scrollBehavior,
    scrollContainer,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          // Layout
          "flex",
          orientation === "horizontal" ? "flex-row" : "flex-col",
          className
        ),
      },
      rootProps
    ),
    render,
    state: {
      orientation,
      slot: "scroll-spy",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <ScrollSpyContext.Provider value={contextValue}>
        {element}
      </ScrollSpyContext.Provider>
    </StoreContext.Provider>
  );
}

interface ScrollSpyNavProps
  extends ComponentProps<"nav">,
    useRender.ComponentProps<"nav"> {}
export function ScrollSpyNav(props: ScrollSpyNavProps) {
  const { render, className, ...navProps } = props;

  const { orientation } = useScrollSpyContext(NAV_NAME);

  return useRender({
    defaultTagName: "nav",
    props: mergeProps<"nav">(
      {
        className: cn(
          // Layout
          "flex gap-2",
          orientation === "horizontal" ? "flex-col" : "flex-row",
          className
        ),
      },
      navProps
    ),
    render,
    state: {
      orientation,
      slot: "scroll-spy-nav",
    },
  });
}

interface ScrollSpyLinkProps
  extends ComponentProps<"a">,
    useRender.ComponentProps<"a"> {
  value: string;
}
export function ScrollSpyLink(props: ScrollSpyLinkProps) {
  const { value: linkValue, render, onClick, className, ...linkProps } = props;

  const { orientation, onScrollToSection } = useScrollSpyContext(LINK_NAME);
  const value = useStore((state) => state.value);
  const isActive = value === linkValue;

  function onLinkClick(event: ReactMouseEvent<LinkElement>) {
    event.preventDefault();
    onClick?.(event);
    onScrollToSection(linkValue);
  }

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          "rounded px-3 py-1.5 font-medium text-muted-foreground text-sm transition-colors hover:bg-accent hover:text-accent-foreground data-[state=active]:bg-accent data-[state=active]:text-foreground",
          className
        ),
        href: `#${linkValue}`,
        onClick: onLinkClick,
      },
      linkProps
    ),
    render,
    state: {
      orientation,
      slot: "scroll-spy-link",
      state: isActive ? "active" : "inactive",
    },
  });
}

interface ScrollSpyViewportProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}
export function ScrollSpyViewport(props: ScrollSpyViewportProps) {
  const { render, className, ...viewportProps } = props;

  const { orientation } = useScrollSpyContext(VIEWPORT_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("flex flex-1 flex-col gap-8", className),
      },
      viewportProps
    ),
    render,
    state: {
      orientation,
      slot: "scroll-spy-viewport",
    },
  });
}

interface ScrollSpySectionProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  value: string;
}
export function ScrollSpySection(props: ScrollSpySectionProps) {
  const { render, ref, value, ...sectionProps } = props;

  const { orientation, onSectionRegister, onSectionUnregister } =
    useScrollSpyContext(SECTION_NAME);
  const sectionRef = useRef<SectionElement>(null);
  const composedRef = useComposedRefs(ref, sectionRef);

  useIsomorphicLayoutEffect(() => {
    const element = sectionRef.current;
    if (!(element && value)) return;

    onSectionRegister(value, element);

    return () => {
      onSectionUnregister(value);
    };
  }, [value, onSectionRegister, onSectionUnregister]);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        id: value,
        ref: composedRef,
      },
      sectionProps
    ),
    render,
    state: {
      orientation,
      slot: "scroll-spy-section",
    },
  });
}
