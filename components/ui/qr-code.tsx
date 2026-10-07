"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  useContext,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";

import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

import { tryCatch } from "~/utils/try-catch";

const ROOT_NAME = "QRCode";
const CANVAS_NAME = "QRCodeCanvas";
const SVG_NAME = "QRCodeSvg";
const IMAGE_NAME = "QRCodeImage";
const SKELETON_NAME = "QRCodeSkeleton";

type QRCodeLevel = "L" | "M" | "Q" | "H";

interface QRCodeCanvasOpts {
  color?: {
    dark: string;
    light: string;
  };
  errorCorrectionLevel: QRCodeLevel;
  margin?: number;
  quality?: number;
  rendererOpts?: {
    quality?: number;
  };
  type?: "image/png" | "image/jpeg" | "image/webp";
  width?: number;
}

interface StoreState {
  dataUrl: string | null;
  error: Error | null;
  generationKey: string;
  isGenerating: boolean;
  svgString: string | null;
}

interface Store {
  getState: () => StoreState;
  notify: () => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  setStates: (updates: Partial<StoreState>) => void;
  subscribe: (callback: () => void) => () => void;
}

interface QRCodeContextValue {
  backgroundColor: string;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  foregroundColor: string;
  level: QRCodeLevel;
  margin: number;
  size: number;
  value: string;
}

const StoreContext = createContext<Store | null>(null);

export function useQRCode<T>(selector: (state: StoreState) => T): T {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error(`\`useQRCode\` must be used within \`${ROOT_NAME}\``);
  }

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
const QRCodeContext = createContext<QRCodeContextValue | null>(null);

function useQRCodeContext(consumerName: string) {
  const context = useContext(QRCodeContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface QRCodeProps
  extends Omit<useRender.ComponentProps<"div">, "onError"> {
  backgroundColor?: string;
  foregroundColor?: string;
  level?: QRCodeLevel;
  margin?: number;
  onError?: (error: Error) => void;
  onGenerated?: () => void;
  quality?: number;
  size?: number;
  value: string;
}

export function QRCode(props: QRCodeProps) {
  const {
    value,
    size = 200,
    level = "M",
    margin = 1,
    quality = 0.92,
    backgroundColor = "#ffffff",
    foregroundColor = "#000000",
    onError,
    onGenerated,
    className,
    style,
    render,
    ...rootProps
  } = props;

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    dataUrl: null,
    error: null,
    generationKey: "",
    isGenerating: false,
    svgString: null,
  }));

  // kept: interior-mutability boundary (custom store with stable identity)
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
        store.notify();
      },
      setStates: (updates) => {
        let hasChanged = false;

        for (const key of Object.keys(updates) as Array<keyof StoreState>) {
          const value = updates[key];
          if (value !== undefined && !Object.is(stateRef.current[key], value)) {
            Object.assign(stateRef.current, { [key]: value });
            hasChanged = true;
          }
        }

        if (hasChanged) {
          store.notify();
        }
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef]
  );

  const canvasOpts: QRCodeCanvasOpts = {
    color: {
      dark: foregroundColor,
      light: backgroundColor,
    },
    errorCorrectionLevel: level,
    margin,
    quality,
    type: "image/png",
    width: size,
  };

  const generationKey = value
    ? JSON.stringify({
        backgroundColor,
        foregroundColor,
        level,
        margin,
        quality,
        size,
        value,
      })
    : "";

  // stable by contract — useEffectEvent (effect-only)
  const onQRCodeGenerate = useEffectEvent(
    async (targetGenerationKey: string) => {
      if (!(value && targetGenerationKey)) return;

      const currentState = store.getState();
      if (
        currentState.isGenerating ||
        currentState.generationKey === targetGenerationKey
      )
        return;

      store.setStates({
        error: null,
        isGenerating: true,
      });

      const importResult = await tryCatch(import("qrcode"));
      if (importResult.error) {
        const parsedError = importResult.error;
        store.setStates({
          error: parsedError,
          isGenerating: false,
        });
        onError?.(parsedError);
        return;
      }
      const QRCode = importResult.data.default;

      const dataUrlResult = await tryCatch(QRCode.toDataURL(value, canvasOpts));
      const dataUrl = dataUrlResult.data;

      if (canvasRef.current) {
        const canvasResult = await tryCatch(
          QRCode.toCanvas(canvasRef.current, value, canvasOpts)
        );
        if (canvasResult.error) {
          const parsedError = canvasResult.error;
          store.setStates({
            error: parsedError,
            isGenerating: false,
          });
          onError?.(parsedError);
          return;
        }
      }

      const svgResult = await tryCatch(
        QRCode.toString(value, {
          color: canvasOpts.color,
          errorCorrectionLevel: canvasOpts.errorCorrectionLevel,
          margin: canvasOpts.margin,
          type: "svg",
          width: canvasOpts.width,
        })
      );
      if (svgResult.error) {
        const parsedError = svgResult.error;
        store.setStates({
          error: parsedError,
          isGenerating: false,
        });
        onError?.(parsedError);
        return;
      }

      store.setStates({
        dataUrl,
        generationKey: targetGenerationKey,
        isGenerating: false,
        svgString: svgResult.data,
      });

      onGenerated?.();
    }
  );

  const contextValue: QRCodeContextValue = {
    backgroundColor,
    canvasRef,
    foregroundColor,
    level,
    margin,
    size,
    value,
  };

  useLayoutEffect(() => {
    if (generationKey) {
      const rafId = requestAnimationFrame(() => {
        onQRCodeGenerate(generationKey);
      });

      return () => cancelAnimationFrame(rafId);
    }
  }, [generationKey]);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("relative flex flex-col items-center gap-2", className),
        style: {
          "--qr-code-size": `${size}px`,
          ...style,
        } as CSSProperties,
      },
      rootProps
    ),
    render,
    state: { slot: "qr-code" },
  });

  return (
    <StoreContext.Provider value={store}>
      <QRCodeContext.Provider value={contextValue}>
        {element}
      </QRCodeContext.Provider>
    </StoreContext.Provider>
  );
}

interface QRCodeCanvasProps
  extends ComponentProps<"canvas">,
    useRender.ComponentProps<"canvas"> {}

export function QRCodeCanvas({
  render,
  className,
  ref,
  ...canvasProps
}: QRCodeCanvasProps) {
  const context = useQRCodeContext(CANVAS_NAME);
  const generationKey = useQRCode((state) => state.generationKey);

  const composedRef = useComposedRefs(ref, context.canvasRef);

  return useRender({
    defaultTagName: "canvas",
    props: mergeProps<"canvas">(
      {
        className: cn(
          "relative max-h-(--qr-code-size) max-w-(--qr-code-size)",
          !generationKey && "invisible",
          className
        ),
        height: context.size,
        ref: composedRef,
        width: context.size,
      },
      canvasProps
    ),
    render,
    state: { slot: "qr-code-canvas" },
  });
}

interface QRCodeSvgProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function QRCodeSvg({
  render,
  className,
  style,
  ...svgProps
}: QRCodeSvgProps) {
  const context = useQRCodeContext(SVG_NAME);
  const svgString = useQRCode((state) => state.svgString);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "relative max-h-(--qr-code-size) max-w-(--qr-code-size)",
          className
        ),
        // Trust boundary: `svgString` is the output of `qrcode.toString` —
        // user `value` flows through that library, which is responsible for
        // escaping. If you swap libraries, re-validate sanitization here.
        dangerouslySetInnerHTML: svgString ? { __html: svgString } : undefined,
        style: { height: context.size, width: context.size, ...style },
      },
      svgProps
    ),
    render,
    state: { slot: "qr-code-svg" },
  });

  if (!svgString) return null;

  return element;
}

interface QRCodeImageProps
  extends ComponentProps<"img">,
    useRender.ComponentProps<"img"> {
  alt?: string;
}

export function QRCodeImage({
  alt = "QR Code",
  render,
  className,
  ...imageProps
}: QRCodeImageProps) {
  const context = useQRCodeContext(IMAGE_NAME);
  const dataUrl = useQRCode((state) => state.dataUrl);

  const element = useRender({
    defaultTagName: "img",
    props: mergeProps<"img">(
      {
        alt,
        className: cn(
          "relative max-h-(--qr-code-size) max-w-(--qr-code-size)",
          className
        ),
        height: context.size,
        src: dataUrl ?? undefined,
        width: context.size,
      },
      imageProps
    ),
    render,
    state: { slot: "qr-code-image" },
  });

  if (!dataUrl) return null;

  return element;
}

interface QRCodeDownloadProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {
  filename?: string;
  format?: "png" | "svg";
}

export function QRCodeDownload(props: QRCodeDownloadProps) {
  const {
    filename = "qrcode",
    format = "png",
    render,
    className,
    children,
    ...buttonProps
  } = props;

  const dataUrl = useQRCode((state) => state.dataUrl);
  const svgString = useQRCode((state) => state.svgString);

  function onClick(event: ReactMouseEvent<HTMLButtonElement>) {
    buttonProps.onClick?.(event);
    if (event.defaultPrevented) return;

    const link = document.createElement("a");

    if (format === "png" && dataUrl) {
      link.href = dataUrl;
      link.download = `${filename}.png`;
    } else if (format === "svg" && svgString) {
      const blob = new Blob([svgString], { type: "image/svg+xml" });
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}.svg`;
    } else {
      return;
    }

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (format === "svg" && svgString) {
      URL.revokeObjectURL(link.href);
    }
  }

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        children: children ?? `Download ${format.toUpperCase()}`,
        className: cn("max-w-(--qr-code-size)", className),
        onClick,
        type: "button",
      },
      buttonProps
    ),
    render,
    state: { slot: "qr-code-download" },
  });
}

interface QRCodeOverlayProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function QRCodeOverlay({
  render,
  className,
  ...overlayProps
}: QRCodeOverlayProps) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-sm bg-background",
          className
        ),
      },
      overlayProps
    ),
    render,
    state: { slot: "qr-code-overlay" },
  });
}

interface QRCodeSkeletonProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function QRCodeSkeleton({
  render,
  className,
  style,
  ...skeletonProps
}: QRCodeSkeletonProps) {
  const context = useQRCodeContext(SKELETON_NAME);
  const dataUrl = useQRCode((state) => state.dataUrl);
  const svgString = useQRCode((state) => state.svgString);
  const generationKey = useQRCode((state) => state.generationKey);

  const isLoaded = dataUrl || svgString || generationKey;

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "absolute max-h-(--qr-code-size) max-w-(--qr-code-size) animate-pulse bg-accent motion-reduce:animate-none",
          className
        ),
        style: {
          height: context.size,
          width: context.size,
          ...style,
        },
      },
      skeletonProps
    ),
    render,
    state: { slot: "qr-code-skeleton" },
  });

  if (isLoaded) return null;

  return element;
}
