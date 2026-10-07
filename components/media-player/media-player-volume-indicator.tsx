"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Volume1Icon, Volume2Icon, VolumeXIcon } from "lucide-react";
import { useMediaSelector as useMediaPlayer } from "media-chrome/react/media-store";

import { cn } from "~/lib/cn";

import { useMediaPlayerStore } from "./context";
import type { DivProps } from "./types";

export function MediaPlayerVolumeIndicator(props: DivProps) {
  const { render, className, ...indicatorProps } = props;

  const mediaVolume = useMediaPlayer((state) => state.mediaVolume ?? 1);
  const mediaMuted = useMediaPlayer((state) => state.mediaMuted ?? false);
  const mediaVolumeLevel = useMediaPlayer(
    (state) => state.mediaVolumeLevel ?? "high"
  );
  const volumeIndicatorVisible = useMediaPlayerStore(
    (state) => state.volumeIndicatorVisible
  );

  const effectiveVolume = mediaMuted ? 0 : mediaVolume;
  const volumePercentage = Math.round(effectiveVolume * 100);
  const barCount = 10;
  const activeBarCount = Math.ceil(effectiveVolume * barCount);

  const rendered = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-label": `Volume ${mediaMuted ? "muted" : `${volumePercentage}%`}`,
        "aria-live": "polite" as const,
        children: (
          <div className="fade-in-0 zoom-in-95 flex animate-in flex-col items-center gap-3 rounded-lg bg-black/30 px-6 py-4 text-white backdrop-blur-xs duration-200">
            <div className="flex items-center gap-2">
              {mediaVolumeLevel === "off" || mediaMuted ? (
                <VolumeXIcon className="size-6" />
              ) : mediaVolumeLevel === "high" ? (
                <Volume2Icon className="size-6" />
              ) : (
                <Volume1Icon className="size-6" />
              )}
              <span className="font-medium text-sm tabular-nums">
                {mediaMuted ? "Muted" : `${volumePercentage}%`}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: barCount }, (_, index) => (
                <div
                  className={cn(
                    "w-1.5 rounded-full transition-[scale,background-color] duration-200",
                    index < activeBarCount && !mediaMuted
                      ? "scale-100 bg-white"
                      : "scale-90 bg-white/30"
                  )}
                  key={index}
                  style={{
                    animationDelay: `${index * 50}ms`,
                    height: `${12 + index * 2}px`,
                  }}
                />
              ))}
            </div>
          </div>
        ),
        className: cn(
          "pointer-events-none absolute inset-0 z-50 flex items-center justify-center",
          className
        ),
        role: "status",
      },
      indicatorProps
    ),
    render,
    state: { slot: "media-player-volume-indicator" },
  });

  if (!volumeIndicatorVisible) return null;

  return rendered;
}
