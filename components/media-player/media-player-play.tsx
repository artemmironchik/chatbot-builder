"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import type { ComponentProps, MouseEvent as ReactMouseEvent } from "react";

import { Button } from "~/ui/button";

import { cn } from "~/lib/cn";

import { useMediaPlayerContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";

export function MediaPlayerPlay(props: ComponentProps<typeof Button>) {
  const { children, className, disabled, ...playButtonProps } = props;

  const context = useMediaPlayerContext("MediaPlayerPlay");
  const dispatch = useMediaDispatch();
  const mediaPaused = useMediaPlayer((state) => state.mediaPaused ?? true);

  const isDisabled = disabled || context.disabled;

  const onPlayToggle = (event: ReactMouseEvent<HTMLButtonElement>) => {
    props.onClick?.(event);

    if (event.defaultPrevented) return;

    dispatch({
      type: mediaPaused
        ? MediaActionTypes.MEDIA_PLAY_REQUEST
        : MediaActionTypes.MEDIA_PAUSE_REQUEST,
    });
  };

  return (
    <MediaPlayerTooltip
      shortcut="Space"
      tooltip={mediaPaused ? "Play" : "Pause"}
    >
      <Button
        aria-controls={context.mediaId}
        aria-label={mediaPaused ? "Play" : "Pause"}
        aria-pressed={!mediaPaused}
        data-disabled={isDisabled ? "" : undefined}
        data-slot="media-player-play-button"
        data-state={mediaPaused ? "off" : "on"}
        disabled={isDisabled}
        type="button"
        {...playButtonProps}
        className={cn("[&_svg:not([class*='fill-'])]:fill-current", className)}
        onClick={onPlayToggle}
        size="sm"
        variant="ghost"
      >
        {children ?? (mediaPaused ? <PlayIcon /> : <PauseIcon />)}
      </Button>
    </MediaPlayerTooltip>
  );
}
