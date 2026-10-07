"use client";

import { RewindIcon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import type { MouseEvent as ReactMouseEvent } from "react";

import { Button } from "~/ui/button";

import { SEEK_STEP_SHORT } from "./constants";
import { useMediaPlayerContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";
import type { MediaPlayerSeekBackwardProps } from "./types";

export function MediaPlayerSeekBackward(props: MediaPlayerSeekBackwardProps) {
  const {
    seconds = SEEK_STEP_SHORT,
    children,
    className,
    disabled,
    ...seekBackwardProps
  } = props;

  const context = useMediaPlayerContext("MediaPlayerSeekBackward");
  const dispatch = useMediaDispatch();
  const mediaCurrentTime = useMediaPlayer(
    (state) => state.mediaCurrentTime ?? 0
  );

  const isDisabled = disabled || context.disabled;

  const onSeekBackward = (event: ReactMouseEvent<HTMLButtonElement>) => {
    props.onClick?.(event);

    if (event.defaultPrevented) return;

    dispatch({
      detail: Math.max(0, mediaCurrentTime - seconds),
      type: MediaActionTypes.MEDIA_SEEK_REQUEST,
    });
  };

  return (
    <MediaPlayerTooltip
      shortcut={context.isVideo ? ["←"] : ["Shift ←"]}
      tooltip={`Back ${seconds}s`}
    >
      <Button
        aria-controls={context.mediaId}
        aria-label={`Back ${seconds} seconds`}
        data-disabled={isDisabled ? "" : undefined}
        data-slot="media-player-seek-backward"
        disabled={isDisabled}
        type="button"
        {...seekBackwardProps}
        className={className}
        onClick={onSeekBackward}
        size="sm"
        variant="ghost"
      >
        {children ?? <RewindIcon />}
      </Button>
    </MediaPlayerTooltip>
  );
}
