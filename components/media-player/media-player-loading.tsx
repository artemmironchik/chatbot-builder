"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Loader2Icon } from "lucide-react";
import { useMediaSelector as useMediaPlayer } from "media-chrome/react/media-store";
import { useEffect, useRef, useState } from "react";

import { cn } from "~/lib/cn";

import type { MediaPlayerLoadingProps } from "./types";

export function MediaPlayerLoading(props: MediaPlayerLoadingProps) {
  const { delayMs = 500, render, className, children, ...loadingProps } = props;

  const isLoading = useMediaPlayer((state) => state.mediaLoading ?? false);
  const isPaused = useMediaPlayer((state) => state.mediaPaused ?? true);
  const hasPlayed = useMediaPlayer((state) => state.mediaHasPlayed ?? false);

  const shouldShowLoading = isLoading && !isPaused;
  const shouldUseDelay = hasPlayed && shouldShowLoading;
  const loadingDelayMs = shouldUseDelay ? delayMs : 0;

  const [shouldRender, setShouldRender] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (shouldShowLoading) {
      if (loadingDelayMs > 0) {
        timeoutRef.current = setTimeout(() => {
          setShouldRender(true);
          timeoutRef.current = null;
        }, loadingDelayMs);
      } else {
        setShouldRender(true);
      }
    } else {
      setShouldRender(false);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [shouldShowLoading, loadingDelayMs]);

  const rendered = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-live": "polite" as const,
        children: children ?? (
          <Loader2Icon className="size-20 animate-spin stroke-[.0938rem] text-primary" />
        ),
        className: cn(
          "fade-in-0 zoom-in-95 pointer-events-none absolute inset-0 z-50 flex animate-in items-center justify-center duration-200",
          className
        ),
        role: "status",
      },
      loadingProps
    ),
    render,
    state: { slot: "media-player-loading" },
  });

  if (!shouldRender) return null;

  return rendered;
}
