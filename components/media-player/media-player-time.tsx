"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  timeUtils,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";

import { cn } from "~/lib/cn";

import type { MediaPlayerTimeProps } from "./types";

export function MediaPlayerTime(props: MediaPlayerTimeProps) {
  const { variant = "progress", render, className, ...timeProps } = props;

  const mediaCurrentTime = useMediaPlayer(
    (state) => state.mediaCurrentTime ?? 0
  );
  const [, seekableEnd = 0] = useMediaPlayer(
    (state) => state.mediaSeekable ?? [0, 0]
  );

  const times = (() => {
    if (variant === "remaining") {
      return {
        remaining: timeUtils.formatTime(
          seekableEnd - mediaCurrentTime,
          seekableEnd
        ),
      };
    }

    if (variant === "duration") {
      return {
        duration: timeUtils.formatTime(seekableEnd, seekableEnd),
      };
    }

    return {
      current: timeUtils.formatTime(mediaCurrentTime, seekableEnd),
      duration: timeUtils.formatTime(seekableEnd, seekableEnd),
    };
  })();

  const isSingleValue = variant === "remaining" || variant === "duration";

  const timeChildren = isSingleValue ? (
    times[variant]
  ) : (
    <>
      <span className="tabular-nums">{times.current}</span>
      <span aria-hidden="true" aria-valuenow={0} role="separator" tabIndex={-1}>
        /
      </span>
      <span className="tabular-nums">{times.duration}</span>
    </>
  );

  const timeClassName = isSingleValue
    ? cn("text-foreground/90 text-sm tabular-nums", className)
    : cn("flex items-center gap-1 text-foreground/90 text-sm", className);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: timeChildren,
        className: timeClassName,
      },
      timeProps
    ),
    render,
    state: { slot: "media-player-time", variant },
  });
}
