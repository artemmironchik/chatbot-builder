"use client";

import { FastForwardIcon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import type { MouseEvent as ReactMouseEvent } from "react";

import { Button } from "~/ui/button";

import { SEEK_STEP_LONG } from "./constants";
import { useMediaPlayerContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";
import type { MediaPlayerSeekForwardProps } from "./types";

export function MediaPlayerSeekForward(props: MediaPlayerSeekForwardProps) {
  const {
    seconds = SEEK_STEP_LONG,
    children,
    className,
    disabled,
    ...seekForwardProps
  } = props;

  const context = useMediaPlayerContext("MediaPlayerSeekForward");
  const dispatch = useMediaDispatch();
  const mediaCurrentTime = useMediaPlayer(
    (state) => state.mediaCurrentTime ?? 0
  );
  const [, seekableEnd] = useMediaPlayer(
    (state) => state.mediaSeekable ?? [0, 0]
  );
  const isDisabled = disabled || context.disabled;

  const onSeekForward = (event: ReactMouseEvent<HTMLButtonElement>) => {
    props.onClick?.(event);

    if (event.defaultPrevented) return;

    dispatch({
      detail: Math.min(
        seekableEnd ?? Number.POSITIVE_INFINITY,
        mediaCurrentTime + seconds
      ),
      type: MediaActionTypes.MEDIA_SEEK_REQUEST,
    });
  };

  return (
    <MediaPlayerTooltip
      shortcut={context.isVideo ? ["→"] : ["Shift →"]}
      tooltip={`Forward ${seconds}s`}
    >
      <Button
        aria-controls={context.mediaId}
        aria-label={`Forward ${seconds} seconds`}
        data-disabled={isDisabled ? "" : undefined}
        data-slot="media-player-seek-forward"
        disabled={isDisabled}
        type="button"
        {...seekForwardProps}
        className={className}
        onClick={onSeekForward}
        size="sm"
        variant="ghost"
      >
        {children ?? <FastForwardIcon />}
      </Button>
    </MediaPlayerTooltip>
  );
}
