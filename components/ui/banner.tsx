"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { XIcon } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as ReactDOM from "react-dom";

import { Button } from "~/ui/button";
import { triggerIconsStatic } from "~/ui/config/interaction";

import { useAsRef } from "~/hooks/use-as-ref";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const BANNER_ANIMATION_DURATION = 400;
const DEFAULT_BANNER_PRIORITY = 0;
const DEFAULT_BANNER_DISMISSIBLE = true;

type BannerVariant = "default" | "info" | "success" | "warning" | "destructive";
type BannerSide = "top" | "bottom";

interface DivProps
  extends useRender.ComponentProps<"div">,
    ComponentProps<"div"> {}

interface BannerRenderProps {
  dismissible: boolean;
  id: string;
  onClose: () => void;
  onRemove: () => void;
  variant?: BannerVariant;
}

export type BannerContent =
  | ReactNode
  | ((props: BannerRenderProps) => ReactNode);

interface BannerData {
  content: BannerContent;
  dismissible?: boolean;
  duration?: number;
  id: string;
  onDismiss?: () => void;
  priority?: number;
  variant?: BannerVariant;
}

interface StoreState {
  banners: BannerData[];
  heights: Map<string, number>;
  removing: Set<string>;
}

interface Store {
  getState: () => StoreState;
  notify: () => void;
  onBannerAdd: (banner: Omit<BannerData, "id">) => string;
  onBannerRemove: (id: string) => void;
  onBannersClear: () => void;
  onHeightChange: (id: string, height: number) => void;
  onHeightRemove: (id: string) => void;
  onRemovingChange: (id: string, value: boolean) => void;
  subscribe: (callback: () => void) => () => void;
}

const StoreContext = createContext<Store | null>(null);

function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`Banners\``);
  }
  return context;
}

function useStore<T>(store: Store, selector: (state: StoreState) => T): T {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState())
  );
}

interface BannerContextValue {
  dismissible?: boolean;
  id?: string;
  onClose?: () => void;
  variant?: BannerVariant | null;
}

const BannerContext = createContext<BannerContextValue | null>(null);

function useBannerContext(consumerName: string) {
  const context = useContext(BannerContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`Banner\``);
  }
  return context;
}

export function useBanner() {
  const { id, variant, dismissible, onClose } = useBannerContext("useBanner");
  const storeContext = useContext(StoreContext);

  const onRemove =
    id && storeContext ? () => storeContext.onBannerRemove(id) : undefined;

  return {
    dismissible,
    id,
    onClose,
    onRemove,
    variant,
  };
}

interface BannersProps {
  children?: ReactNode;
  container?: Element | DocumentFragment | null;
  maxVisible?: number;
  side?: BannerSide;
}

export function Banners(props: BannersProps) {
  const {
    children,
    maxVisible = 1,
    side = "top",
    container: containerProp,
  } = props;

  const stateRef = useLazyRef<StoreState>(() => ({
    banners: [],
    heights: new Map(),
    removing: new Set(),
  }));
  const listenersRef = useLazyRef<Set<() => void>>(() => new Set());
  const timeoutsRef = useLazyRef<Map<string, ReturnType<typeof setTimeout>>>(
    () => new Map()
  );

  // kept: useSyncExternalStore store identity stability contract
  const store: Store = useMemo(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const listener of listenersRef.current) {
          listener();
        }
      },
      onBannerAdd: (banner) => {
        const id = crypto.randomUUID();
        const newBanner: BannerData = { ...banner, id };
        const priority = banner.priority ?? DEFAULT_BANNER_PRIORITY;

        const banners = [...stateRef.current.banners];
        const insertIndex = banners.findIndex(
          (b) => (b.priority ?? DEFAULT_BANNER_PRIORITY) < priority
        );

        if (insertIndex === -1) {
          banners.push(newBanner);
        } else {
          banners.splice(insertIndex, 0, newBanner);
        }

        stateRef.current.banners = banners;
        store.notify();

        if (banner.duration && banner.duration > 0) {
          const timeoutId = setTimeout(() => {
            store.onRemovingChange(id, true);
            timeoutsRef.current.delete(id);
          }, banner.duration);
          timeoutsRef.current.set(id, timeoutId);
        }

        return id;
      },
      onBannerRemove: (id) => {
        const banner = stateRef.current.banners.find((b) => b.id === id);
        if (!banner) return;

        const timeoutId = timeoutsRef.current.get(id);
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutsRef.current.delete(id);
        }

        const newRemoving = new Set(stateRef.current.removing);
        newRemoving.delete(id);
        stateRef.current.removing = newRemoving;

        banner.onDismiss?.();
        stateRef.current.banners = stateRef.current.banners.filter(
          (b) => b.id !== id
        );
        store.notify();
      },
      onBannersClear: () => {
        for (const timeoutId of timeoutsRef.current.values()) {
          clearTimeout(timeoutId);
        }
        timeoutsRef.current.clear();
        stateRef.current.removing = new Set();
        stateRef.current.heights = new Map();
        stateRef.current.banners = [];
        store.notify();
      },
      onHeightChange: (id, height) => {
        if (stateRef.current.heights.get(id) === height) return;
        const newHeights = new Map(stateRef.current.heights);
        newHeights.set(id, height);
        stateRef.current.heights = newHeights;
        store.notify();
      },
      onHeightRemove: (id) => {
        if (!stateRef.current.heights.has(id)) return;
        const newHeights = new Map(stateRef.current.heights);
        newHeights.delete(id);
        stateRef.current.heights = newHeights;
        store.notify();
      },
      onRemovingChange: (id, value) => {
        const newSet = new Set(stateRef.current.removing);
        if (value) {
          newSet.add(id);
        } else {
          newSet.delete(id);
        }
        stateRef.current.removing = newSet;
        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [stateRef, listenersRef, timeoutsRef]
  );

  const banners = useStore(store, (state) => state.banners);
  const heights = useStore(store, (state) => state.heights);
  const visibleBanners = banners.slice(0, maxVisible);
  const container = containerProp ?? globalThis.document?.body ?? null;

  let totalHeight = 0;
  for (const banner of visibleBanners) {
    totalHeight += heights.get(banner.id) ?? 0;
  }

  return (
    <StoreContext.Provider value={store}>
      {children}
      {container &&
        visibleBanners.length > 0 &&
        ReactDOM.createPortal(
          <div
            className={cn(
              "pointer-events-none fixed right-0 left-0 isolate z-50",
              side === "top" ? "top-0" : "bottom-0"
            )}
            data-side={side}
            data-slot="banner-container"
            style={{
              height: totalHeight > 0 ? totalHeight : "auto",
              transition: `height ${BANNER_ANIMATION_DURATION}ms cubic-bezier(0.32, 0.72, 0, 1)`,
            }}
          >
            {visibleBanners.map((banner, index) => (
              <BannerImpl
                banner={banner}
                index={index}
                key={banner.id}
                side={side}
              />
            ))}
          </div>,
          container
        )}
    </StoreContext.Provider>
  );
}

export function useBanners() {
  const store = useStoreContext("useBanners");
  const banners = useStore(store, (state) => state.banners);

  return {
    banners,
    onBannerAdd: store.onBannerAdd,
    onBannerRemove: store.onBannerRemove,
    onBannersClear: store.onBannersClear,
  };
}

const bannerVariants = cva(
  cn(
    // Layout & Size
    "pointer-events-auto relative flex w-full items-center gap-2 px-4 py-3",
    // Shape & Border
    "border-b",
    // Typography
    "text-sm",
    // Motion
    "motion-reduce:transition-none"
  ),
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive: "bg-destructive/15 text-destructive-foreground",
        info: "bg-info/15 text-info-foreground",
        success: "bg-success/15 text-success-foreground",
        warning: "bg-warning/15 text-warning-foreground",
      },
    },
  }
);

interface BannerImplProps {
  banner: BannerData;
  index: number;
  side: BannerSide;
}

function BannerImpl(props: BannerImplProps) {
  const { banner, side, index } = props;

  const store = useStoreContext("BannerImpl");
  const removing = useStore(store, (state) => state.removing.has(banner.id));
  const banners = useStore(store, (state) => state.banners);
  const heights = useStore(store, (state) => state.heights);

  const [mounted, setMounted] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const offsetBeforeRemoveRef = useRef(0);

  let offset = 0;
  for (const b of banners) {
    if (b.id === banner.id) break;
    offset += heights.get(b.id) ?? 0;
  }

  if (!removing) {
    offsetBeforeRemoveRef.current = offset;
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    if (!bannerRef.current || removing) return;
    const height = bannerRef.current.getBoundingClientRect().height;
    store.onHeightChange(banner.id, height);
  }, [store, banner.id, removing]);

  useEffect(() => {
    if (!removing) return;
    store.onHeightRemove(banner.id);
    const timeoutId = setTimeout(
      () => store.onBannerRemove(banner.id),
      BANNER_ANIMATION_DURATION
    );
    return () => clearTimeout(timeoutId);
  }, [removing, store, banner.id]);

  const onClose = () => store.onRemovingChange(banner.id, true);

  const onRemove = () => store.onBannerRemove(banner.id);

  const dismissible = banner.dismissible ?? DEFAULT_BANNER_DISMISSIBLE;

  const contextValue: BannerContextValue = {
    dismissible,
    id: banner.id,
    onClose,
    variant: banner.variant,
  };

  const renderProps: BannerRenderProps = {
    dismissible,
    id: banner.id,
    onClose,
    onRemove,
    variant: banner.variant,
  };

  const currentOffset = removing ? offsetBeforeRemoveRef.current : offset;
  const isTop = side === "top";

  function getTransform() {
    if (!mounted) return isTop ? "translateY(-100%)" : "translateY(100%)";
    if (removing) {
      return isTop
        ? `translateY(calc(${currentOffset}px - 100%))`
        : `translateY(calc(-${currentOffset}px + 100%))`;
    }
    return isTop
      ? `translateY(${currentOffset}px)`
      : `translateY(-${currentOffset}px)`;
  }

  return (
    <BannerContext.Provider value={contextValue}>
      <div
        aria-live="polite"
        className={bannerVariants({ variant: banner.variant })}
        data-front={index === 0}
        data-index={index}
        data-mounted={mounted}
        data-removed={removing}
        data-side={side}
        data-slot="queued-banner"
        data-state={removing ? "closed" : "open"}
        ref={bannerRef}
        role="status"
        style={{
          position: "absolute",
          [isTop ? "top" : "bottom"]: 0,
          left: 0,
          opacity: mounted && !removing ? 1 : 0,
          right: 0,
          transform: getTransform(),
          transition: `transform ${BANNER_ANIMATION_DURATION}ms cubic-bezier(0.32, 0.72, 0, 1), opacity ${removing ? BANNER_ANIMATION_DURATION / 2 : BANNER_ANIMATION_DURATION}ms ease`,
          zIndex: removing ? 0 : 50 - index,
        }}
      >
        {typeof banner.content === "function"
          ? banner.content(renderProps)
          : banner.content}
      </div>
    </BannerContext.Provider>
  );
}

interface BannerProps extends DivProps, VariantProps<typeof bannerVariants> {
  defaultOpen?: boolean;
  dismissible?: boolean;
  duration?: number;
  onDismiss?: () => void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  priority?: number;
}

export function Banner(props: BannerProps) {
  const {
    className,
    variant = "default",
    open: openProp,
    defaultOpen,
    onOpenChange,
    onDismiss,
    priority,
    dismissible = DEFAULT_BANNER_DISMISSIBLE,
    duration,
    children,
    render,
    ...rootProps
  } = props;

  const store = useContext(StoreContext);

  const isInsideStore = store !== null;
  const isControlled = openProp !== undefined;

  const openRef = useLazyRef(() => openProp ?? defaultOpen ?? true);
  const listenersRef = useLazyRef<Set<() => void>>(() => new Set());
  const bannerIdRef = useRef<string | null>(null);
  const onDismissRef = useAsRef(onDismiss);
  const onOpenChangeRef = useAsRef(onOpenChange);

  if (isControlled) {
    openRef.current = openProp;
  }

  const subscribe = useCallback(
    // kept: useSyncExternalStore subscribe stability contract
    (cb: () => void) => {
      listenersRef.current.add(cb);
      return () => listenersRef.current.delete(cb);
    },
    [listenersRef]
  );

  const getSnapshot = () => openRef.current;

  const open = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    if (!(isInsideStore && store && open)) return;

    const id = store.onBannerAdd({
      content: children,
      dismissible,
      duration,
      onDismiss: () => {
        onDismissRef.current?.();
        onOpenChangeRef.current?.(false);
      },
      priority,
      variant: variant ?? undefined,
    });
    bannerIdRef.current = id;

    return () => {
      if (bannerIdRef.current) {
        store.onBannerRemove(bannerIdRef.current);
        bannerIdRef.current = null;
      }
    };
  }, [
    isInsideStore,
    store,
    open,
    children,
    variant,
    priority,
    dismissible,
    duration,
    onDismissRef,
    onOpenChangeRef,
  ]);

  function onClose() {
    if (!isControlled) {
      openRef.current = false;
      for (const listener of listenersRef.current) {
        listener();
      }
    }
    onOpenChangeRef.current?.(false);
  }

  const contextValue: BannerContextValue = {
    dismissible,
    onClose,
    variant,
  };

  const rendered = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-live": "polite",
        children,
        className: cn(bannerVariants({ variant }), className),
        role: "status",
      },
      rootProps
    ),
    render,
    state: {
      slot: "banner",
      state: "open",
    },
  });

  if (!open || isInsideStore) return null;

  return (
    <BannerContext.Provider value={contextValue}>
      {rendered}
    </BannerContext.Provider>
  );
}

export function BannerIcon(props: DivProps) {
  const { className, render, ...iconProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          // Layout & Size
          "flex shrink-0 items-center",
          // Child selectors — pointer-events-none + shrink-0 on inner svg
          triggerIconsStatic,
          "[&>svg]:size-4",
          className
        ),
      },
      iconProps
    ),
    render,
    state: {
      slot: "banner-icon",
    },
  });
}

export function BannerContent(props: DivProps) {
  const { className, render, ...contentProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("flex min-w-0 flex-1 flex-col gap-1", className),
      },
      contentProps
    ),
    render,
    state: {
      slot: "banner-content",
    },
  });
}

export function BannerTitle(props: ComponentProps<"div">) {
  const { className, ...titleProps } = props;

  return (
    <div
      className={cn("font-medium text-sm leading-none", className)}
      data-slot="banner-title"
      {...titleProps}
    />
  );
}

export function BannerDescription(props: ComponentProps<"div">) {
  const { className, ...descriptionProps } = props;

  return (
    <div
      className={cn("text-xs opacity-90", className)}
      data-slot="banner-description"
      {...descriptionProps}
    />
  );
}

export function BannerActions(props: DivProps) {
  const { className, render, ...actionsProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("flex items-center gap-2", className),
      },
      actionsProps
    ),
    render,
    state: {
      slot: "banner-actions",
    },
  });
}

export function BannerClose(props: ComponentProps<typeof Button>) {
  const { onClick: onClickProp, disabled, children, ...closeProps } = props;

  const { dismissible = DEFAULT_BANNER_DISMISSIBLE, onClose } =
    useBannerContext("BannerClose");

  const isDisabled = disabled ?? !dismissible;

  const onClick: ComponentProps<typeof BannerClose>["onClick"] = (event) => {
    onClickProp?.(event);
    if (event.defaultPrevented || isDisabled) return;
    onClose?.();
  };

  return (
    <Button
      data-slot="banner-close"
      disabled={isDisabled}
      onClick={onClick}
      size="xs"
      variant="ghost"
      {...closeProps}
    >
      {children ?? <XIcon />}
    </Button>
  );
}
