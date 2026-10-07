"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { useMediaSelector as useMediaPlayer } from "media-chrome/react/media-store";

import { cn } from "~/lib/cn";

import { useMediaPlayerStore } from "./context";
import type { DivProps } from "./types";

export function MediaPlayerControlsOverlay(props: DivProps) {
  const { render, className, ...overlayProps } = props;

  const isFullscreen = useMediaPlayer(
    (state) => state.mediaIsFullscreen ?? false
  );
  const controlsVisible = useMediaPlayerStore((state) => state.controlsVisible);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-black/90 to-transparent opacity-0 transition-opacity duration-200 data-visible:opacity-100",
          className
        ),
      },
      overlayProps
    ),
    render,
    state: {
      slot: "media-player-controls-overlay",
      state: isFullscreen ? "fullscreen" : "windowed",
      visible: controlsVisible || undefined,
    },
  });
}
