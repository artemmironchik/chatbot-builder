"use client";

import { Maximize2Icon, Minimize2Icon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import type { MouseEvent as ReactMouseEvent } from "react";

import { Button } from "~/ui/button";

import { useMediaPlayerContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";
import type { MediaPlayerFullscreenProps } from "./types";

export function MediaPlayerFullscreen(props: MediaPlayerFullscreenProps) {
  const { children, className, disabled, ...fullscreenProps } = props;

  const context = useMediaPlayerContext("MediaPlayerFullscreen");
  const dispatch = useMediaDispatch();
  const isFullscreen = useMediaPlayer(
    (state) => state.mediaIsFullscreen ?? false
  );

  const isDisabled = disabled || context.disabled;

  const onFullscreen = (event: ReactMouseEvent<HTMLButtonElement>) => {
    props.onClick?.(event);

    if (event.defaultPrevented) return;

    dispatch({
      type: isFullscreen
        ? MediaActionTypes.MEDIA_EXIT_FULLSCREEN_REQUEST
        : MediaActionTypes.MEDIA_ENTER_FULLSCREEN_REQUEST,
    });
  };

  return (
    <MediaPlayerTooltip shortcut="F" tooltip="Fullscreen">
      <Button
        aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        data-disabled={isDisabled ? "" : undefined}
        data-slot="media-player-fullscreen"
        data-state={isFullscreen ? "on" : "off"}
        disabled={isDisabled}
        type="button"
        {...fullscreenProps}
        className={className}
        onClick={onFullscreen}
        size="sm"
        variant="ghost"
      >
        {children ?? (isFullscreen ? <Minimize2Icon /> : <Maximize2Icon />)}
      </Button>
    </MediaPlayerTooltip>
  );
}
