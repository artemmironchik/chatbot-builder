"use client";

import {
  type ComponentProps,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPanel,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "~/ui/dialog";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
} from "~/ui/drawer";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";
import { useMediaQuery } from "~/hooks/use-media-query";

const ROOT_NAME = "ResponsiveDialog";

interface StoreState {
  isMobile: boolean;
  open: boolean;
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

// `handle` is omitted on purpose: Base UI brands `Dialog.Handle` and `Drawer.Handle` as incompatible nominal types, so one handle can never drive both branches. Detached triggers need a handle whose type matches the branch that is actually mounted — use `Dialog`/`Drawer` directly with `DialogCreateHandle`/`DrawerCreateHandle` for that case.
interface ResponsiveDialogProps
  extends Omit<ComponentProps<typeof Dialog>, "handle"> {
  breakpoint?: number;
  children?: ReactNode;
  modal?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ResponsiveDialog({
  breakpoint = 768,
  open: openProp,
  defaultOpen = false,
  onOpenChange: onOpenChangeProp,
  ...props
}: ResponsiveDialogProps) {
  const isMobile = useMediaQuery({ max: breakpoint });

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    isMobile,
    open: openProp ?? defaultOpen,
  }));

  const onOpenChangeRef = useAsRef(onOpenChangeProp);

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

        if (key === "open" && typeof value === "boolean") {
          stateRef.current.open = value;
          onOpenChangeRef.current?.(value);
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
    [listenersRef, stateRef, onOpenChangeRef]
  );

  if (stateRef.current.isMobile !== isMobile) {
    stateRef.current.isMobile = isMobile;
  }

  const open = useStore((state) => state.open, store);

  useIsomorphicLayoutEffect(() => {
    if (openProp !== undefined) {
      store.setState("open", openProp);
    }
  }, [openProp]);

  function onOpenChange(value: boolean) {
    store.setState("open", value);
  }

  if (isMobile) {
    return (
      <StoreContext.Provider value={store}>
        <Drawer onOpenChange={onOpenChange} open={open} {...props} />
      </StoreContext.Provider>
    );
  }

  return (
    <StoreContext.Provider value={store}>
      <Dialog onOpenChange={onOpenChange} open={open} {...props} />
    </StoreContext.Provider>
  );
}

interface ResponsiveDialogTriggerProps extends ComponentProps<"button"> {
  render?: ComponentProps<typeof DialogTrigger>["render"];
}

export function ResponsiveDialogTrigger({
  render,
  children,
  ...props
}: ResponsiveDialogTriggerProps) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return (
      <DrawerTrigger
        data-variant="drawer"
        render={render as ReactElement | undefined}
        {...props}
      >
        {children}
      </DrawerTrigger>
    );
  }

  return (
    <DialogTrigger data-variant="dialog" render={render} {...props}>
      {children}
    </DialogTrigger>
  );
}

interface ResponsiveDialogCloseProps extends ComponentProps<"button"> {
  render?: ComponentProps<typeof DialogClose>["render"];
}

export function ResponsiveDialogClose({
  render,
  children,
  ...props
}: ResponsiveDialogCloseProps) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return (
      <DrawerClose
        data-variant="drawer"
        render={render as ReactElement | undefined}
        {...props}
      >
        {children}
      </DrawerClose>
    );
  }

  return (
    <DialogClose data-variant="dialog" render={render} {...props}>
      {children}
    </DialogClose>
  );
}

interface ResponsiveDialogPortalProps
  extends ComponentProps<typeof DialogPortal> {
  container?: HTMLElement | null;
}

export function ResponsiveDialogPortal({
  children,
  container,
}: ResponsiveDialogPortalProps) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return (
      <DrawerPortal container={container} data-variant="drawer">
        {children}
      </DrawerPortal>
    );
  }

  return (
    <DialogPortal container={container} data-variant="dialog">
      {children}
    </DialogPortal>
  );
}

interface ResponsiveDialogOverlayProps
  extends Omit<ComponentProps<typeof DialogOverlay>, "className"> {
  className?: string;
}

export function ResponsiveDialogOverlay({
  forceRender,
  render,
  ...props
}: ResponsiveDialogOverlayProps) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return (
      <DrawerBackdrop
        data-variant="drawer"
        forceRender={forceRender}
        {...props}
      />
    );
  }

  return (
    <DialogOverlay
      data-variant="dialog"
      forceRender={forceRender}
      render={render}
      {...props}
    />
  );
}

export function ResponsiveDialogContent({
  className,
  showCloseButton,
  bottomStickOnMobile: _bsm,
  position: _pos,
  initialFocus: _if,
  finalFocus: _ff,
  portalProps: _pp,
  ...props
}: ComponentProps<typeof DialogContent>) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return (
      <DrawerPopup
        className={className as ComponentProps<typeof DrawerPopup>["className"]}
        data-variant="drawer"
        {...(props as ComponentProps<typeof DrawerPopup>)}
      />
    );
  }

  return (
    <DialogContent
      className={className}
      data-variant="dialog"
      showCloseButton={showCloseButton}
      {...props}
    />
  );
}

export function ResponsiveDialogPanel({
  ...props
}: ComponentProps<typeof DialogPanel>) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return <DrawerPanel data-variant="drawer" {...props} />;
  }

  return <DialogPanel data-variant="dialog" {...props} />;
}

export function ResponsiveDialogHeader({
  ...props
}: ComponentProps<typeof DialogHeader>) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return <DrawerHeader data-variant="drawer" {...props} />;
  }

  return <DialogHeader data-variant="dialog" {...props} />;
}

export function ResponsiveDialogFooter({
  ...props
}: ComponentProps<typeof DialogFooter>) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return <DrawerFooter data-variant="drawer" {...props} />;
  }

  return <DialogFooter data-variant="dialog" {...props} />;
}

export function ResponsiveDialogTitle({ ...props }: ComponentProps<"h2">) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return <DrawerTitle data-variant="drawer" {...props} />;
  }

  return <DialogTitle data-variant="dialog" {...props} />;
}

export function ResponsiveDialogDescription({ ...props }: ComponentProps<"p">) {
  const isMobile = useStore((state) => state.isMobile);

  if (isMobile) {
    return <DrawerDescription data-variant="drawer" {...props} />;
  }

  return <DialogDescription data-variant="dialog" {...props} />;
}
