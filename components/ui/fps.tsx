"use client";

import { cva, type VariantProps } from "class-variance-authority";
import {
  type ComponentProps,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import * as ReactDOM from "react-dom";

import { cn } from "~/lib/cn";

const fpsVariants = cva(
  "z-50 flex shrink-0 items-center gap-2 rounded-sm border bg-background/90 px-3 py-1.5 font-mono text-foreground text-sm backdrop-blur-sm",
  {
    defaultVariants: {
      position: "top-right",
      status: "good",
      strategy: "fixed",
    },
    variants: {
      position: {
        "bottom-left": "bottom-4 left-4",
        "bottom-right": "right-4 bottom-4",
        "top-left": "top-4 left-4",
        "top-right": "top-4 right-4",
      },
      status: {
        error: "text-destructive",
        good: "text-primary",
        warning: "text-warning",
      },
      strategy: {
        absolute: "absolute",
        fixed: "fixed",
      },
    },
  }
);

interface FpsProps
  extends ComponentProps<"div">,
    Omit<VariantProps<typeof fpsVariants>, "status"> {
  enabled?: boolean;
  errorThreshold?: number;
  label?: string;
  portalContainer?: Element | DocumentFragment | null;
  updateInterval?: number;
  warningThreshold?: number;
}

type FpsStatus = NonNullable<VariantProps<typeof fpsVariants>["status"]>;

function getFpsStatus(
  fps: number | null,
  warningThreshold: number,
  errorThreshold: number
): FpsStatus | undefined {
  if (fps === null) return;
  if (fps < errorThreshold) return "error";
  if (fps < warningThreshold) return "warning";
  return "good";
}

export function Fps(props: FpsProps) {
  const {
    strategy = "fixed",
    position = "top-right",
    label,
    updateInterval = 500,
    warningThreshold = 30,
    errorThreshold = 20,
    portalContainer: portalContainerProp,
    enabled = true,
    className,
    ...fpsProps
  } = props;

  const [mounted, setMounted] = useState(false);
  const [fps, setFps] = useState<number | null>(null);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const animationFrameRef = useRef<number | null>(null);
  const updateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fpsRootRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => setMounted(true), []);

  const status = getFpsStatus(fps, warningThreshold, errorThreshold);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    function measureFps() {
      const now = performance.now();
      const delta = now - lastTimeRef.current;
      frameCountRef.current += 1;

      if (delta >= updateInterval) {
        const currentFps = Math.round((frameCountRef.current * 1000) / delta);
        setFps(currentFps);
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      animationFrameRef.current = requestAnimationFrame(measureFps);
    }

    function start() {
      if (animationFrameRef.current !== null) return;
      lastTimeRef.current = performance.now();
      frameCountRef.current = 0;
      animationFrameRef.current = requestAnimationFrame(measureFps);
    }

    function stop() {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    }

    const node = fpsRootRef.current;
    let observer: IntersectionObserver | null = null;

    if (node && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        const isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) start();
        else stop();
      });
      observer.observe(node);
    } else {
      start();
    }

    return () => {
      stop();
      observer?.disconnect();
      if (updateTimeoutRef.current !== null) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, [enabled, updateInterval]);

  if (!enabled) return null;

  const portalContainer =
    strategy === "absolute"
      ? null
      : (portalContainerProp ?? (mounted ? globalThis.document?.body : null));

  const Comp = (
    <div
      aria-hidden="true"
      data-slot="fps"
      {...fpsProps}
      className={cn(fpsVariants({ position, status, strategy }), className)}
      ref={fpsRootRef}
    >
      {label && (
        <span className="text-muted-foreground" data-slot="fps-label">
          {label}:
        </span>
      )}
      <span data-slot="fps-value">{fps ?? 0}</span>
    </div>
  );

  return portalContainer ? ReactDOM.createPortal(Comp, portalContainer) : Comp;
}
