"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { useMediaRef } from "media-chrome/react/media-store";

import { useComposedRefs } from "~/ui/lib/compose-refs";

import { useMediaPlayerContext } from "./context";
import type { MediaPlayerAudioProps } from "./types";

export function MediaPlayerAudio(props: MediaPlayerAudioProps) {
  const { render, ref, ...audioProps } = props;

  const context = useMediaPlayerContext("MediaPlayerAudio");
  const mediaRefCallback = useMediaRef();
  const composedRef = useComposedRefs(ref, context.mediaRef, mediaRefCallback);

  return useRender({
    defaultTagName: "audio",
    props: mergeProps<"audio">(
      {
        "aria-describedby": context.descriptionId,
        "aria-labelledby": context.labelId,
        id: context.mediaId,
        ref: composedRef,
      },
      audioProps
    ),
    render,
    state: { slot: "media-player-audio" },
  });
}
