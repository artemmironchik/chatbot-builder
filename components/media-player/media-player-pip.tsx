"use client";

import { PictureInPicture2Icon, PictureInPictureIcon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import type { MouseEvent as ReactMouseEvent } from "react";

import { Button } from "~/ui/button";

import { useMediaPlayerContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";
import type { MediaPlayerPiPProps } from "./types";

export function MediaPlayerPiP(props: MediaPlayerPiPProps) {
  const { children, className, onPipError, disabled, ...pipButtonProps } =
    props;

  const context = useMediaPlayerContext("MediaPlayerPiP");
  const dispatch = useMediaDispatch();
  const isPictureInPicture = useMediaPlayer(
    (state) => state.mediaIsPip ?? false
  );

  const isDisabled = disabled || context.disabled;

  const onPictureInPicture = (event: ReactMouseEvent<HTMLButtonElement>) => {
    props.onClick?.(event);

    if (event.defaultPrevented) return;

    dispatch({
      type: isPictureInPicture
        ? MediaActionTypes.MEDIA_EXIT_PIP_REQUEST
        : MediaActionTypes.MEDIA_ENTER_PIP_REQUEST,
    });

    const mediaElement = context.mediaRef.current;

    if (mediaElement instanceof HTMLVideoElement) {
      if (isPictureInPicture) {
        document.exitPictureInPicture().catch((error) => {
          onPipError?.(error, "exit");
        });
      } else {
        mediaElement.requestPictureInPicture().catch((error) => {
          onPipError?.(error, "enter");
        });
      }
    }
  };

  return (
    <MediaPlayerTooltip shortcut="P" tooltip="Picture in picture">
      <Button
        aria-controls={context.mediaId}
        aria-label={isPictureInPicture ? "Exit pip" : "Enter pip"}
        data-disabled={isDisabled ? "" : undefined}
        data-slot="media-player-pip"
        data-state={isPictureInPicture ? "on" : "off"}
        disabled={isDisabled}
        type="button"
        {...pipButtonProps}
        className={className}
        onClick={onPictureInPicture}
        size="sm"
        variant="ghost"
      >
        {typeof children === "function"
          ? children(isPictureInPicture)
          : (children ??
            (isPictureInPicture ? (
              <PictureInPicture2Icon />
            ) : (
              <PictureInPictureIcon />
            )))}
      </Button>
    </MediaPlayerTooltip>
  );
}
