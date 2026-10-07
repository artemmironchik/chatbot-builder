"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { useMediaSelector as useMediaPlayer } from "media-chrome/react/media-store";

import { cn } from "~/lib/cn";

import { useMediaPlayerContext, useMediaPlayerStore } from "./context";
import type { DivProps } from "./types";

export function MediaPlayerControls(props: DivProps) {
  const { render, className, ...controlsProps } = props;

  const context = useMediaPlayerContext("MediaPlayerControls");
  const isFullscreen = useMediaPlayer(
    (state) => state.mediaIsFullscreen ?? false
  );
  const controlsVisible = useMediaPlayerStore((state) => state.controlsVisible);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          // Layout & Size
          "dark pointer-events-none absolute right-0 bottom-0 left-0 z-50",
          "flex items-center gap-2 px-4 py-3",
          // Visual
          "opacity-0",
          // Transitions
          "transition-opacity duration-200",
          // Visible state
          "data-visible:pointer-events-auto data-visible:opacity-100",
          // Fullscreen padding
          "in-[:fullscreen]:px-6 in-[:fullscreen]:py-4",
          className
        ),
      },
      controlsProps
    ),
    render,
    state: {
      disabled: context.disabled || undefined,
      slot: "media-player-controls",
      state: isFullscreen ? "fullscreen" : "windowed",
      visible: controlsVisible || undefined,
    },
  });
}
