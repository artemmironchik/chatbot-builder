"use client";

import { CaptionsOffIcon, SubtitlesIcon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import type { ComponentProps, MouseEvent as ReactMouseEvent } from "react";

import { Button } from "~/ui/button";

import { useMediaPlayerContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";

export function MediaPlayerCaptions(props: ComponentProps<typeof Button>) {
  const { children, className, disabled, ...captionsProps } = props;

  const context = useMediaPlayerContext("MediaPlayerCaptions");
  const dispatch = useMediaDispatch();
  const isSubtitlesActive = useMediaPlayer(
    (state) => (state.mediaSubtitlesShowing ?? []).length > 0
  );

  const isDisabled = disabled || context.disabled;
  const onCaptionsToggle = (event: ReactMouseEvent<HTMLButtonElement>) => {
    props.onClick?.(event);

    if (event.defaultPrevented) return;

    dispatch({
      type: MediaActionTypes.MEDIA_TOGGLE_SUBTITLES_REQUEST,
    });
  };

  return (
    <MediaPlayerTooltip shortcut="C" tooltip="Captions">
      <Button
        aria-controls={context.mediaId}
        aria-label={isSubtitlesActive ? "Disable captions" : "Enable captions"}
        aria-pressed={isSubtitlesActive}
        data-disabled={isDisabled ? "" : undefined}
        data-slot="media-player-captions"
        data-state={isSubtitlesActive ? "on" : "off"}
        disabled={isDisabled}
        type="button"
        {...captionsProps}
        className={className}
        onClick={onCaptionsToggle}
        size="sm"
        variant="ghost"
      >
        {children ??
          (isSubtitlesActive ? <SubtitlesIcon /> : <CaptionsOffIcon />)}
      </Button>
    </MediaPlayerTooltip>
  );
}
