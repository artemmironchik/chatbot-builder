"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaRef,
} from "media-chrome/react/media-store";
import type { MouseEvent as ReactMouseEvent } from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";

import { useMediaPlayerContext } from "./context";
import type { MediaPlayerVideoProps } from "./types";

export function MediaPlayerVideo(props: MediaPlayerVideoProps) {
  const { render, ref, ...videoProps } = props;

  const context = useMediaPlayerContext("MediaPlayerVideo");
  const dispatch = useMediaDispatch();
  const mediaRefCallback = useMediaRef();
  const composedRef = useComposedRefs(ref, context.mediaRef, mediaRefCallback);

  const onPlayToggle = (event: ReactMouseEvent<HTMLVideoElement>) => {
    props.onClick?.(event);

    if (event.defaultPrevented) return;

    const mediaElement = event.currentTarget;
    if (!mediaElement) return;

    dispatch({
      type: mediaElement.paused
        ? MediaActionTypes.MEDIA_PLAY_REQUEST
        : MediaActionTypes.MEDIA_PAUSE_REQUEST,
    });
  };

  return useRender({
    defaultTagName: "video",
    props: mergeProps<"video">(
      {
        "aria-describedby": context.descriptionId,
        "aria-labelledby": context.labelId,
        id: context.mediaId,
        onClick: onPlayToggle,
        ref: composedRef,
      },
      videoProps
    ),
    render,
    state: { slot: "media-player-video" },
  });
}
