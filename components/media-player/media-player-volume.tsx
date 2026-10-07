"use client";

import { Volume1Icon, Volume2Icon, VolumeXIcon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import { useId } from "react";

import { Button } from "~/ui/button";
import { Slider } from "~/ui/slider";

import { cn } from "~/lib/cn";

import { VOLUME_NAME } from "./constants";
import { useMediaPlayerContext, useStoreContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";
import type { MediaPlayerVolumeProps } from "./types";

export function MediaPlayerVolume(props: MediaPlayerVolumeProps) {
  const { expandable = false, className, disabled, ...volumeProps } = props;

  const context = useMediaPlayerContext(VOLUME_NAME);
  const store = useStoreContext(VOLUME_NAME);
  const dispatch = useMediaDispatch();
  const mediaVolume = useMediaPlayer((state) => state.mediaVolume ?? 1);
  const mediaMuted = useMediaPlayer((state) => state.mediaMuted ?? false);
  const mediaVolumeLevel = useMediaPlayer(
    (state) => state.mediaVolumeLevel ?? "high"
  );

  const sliderId = useId();
  const volumeTriggerId = useId();

  const isDisabled = disabled || context.disabled;

  const onMute = () => {
    dispatch({
      type: mediaMuted
        ? MediaActionTypes.MEDIA_UNMUTE_REQUEST
        : MediaActionTypes.MEDIA_MUTE_REQUEST,
    });
  };

  const onVolumeChange = (value: number | readonly number[]) => {
    const volume = (Array.isArray(value) ? value[0] : value) ?? 0;

    if (!store.getState().dragging) {
      store.setState("dragging", true);
    }

    dispatch({
      detail: volume,
      type: MediaActionTypes.MEDIA_VOLUME_REQUEST,
    });
  };

  const onVolumeCommit = (value: number | readonly number[]) => {
    const volume = (Array.isArray(value) ? value[0] : value) ?? 0;

    if (store.getState().dragging) {
      store.setState("dragging", false);
    }

    dispatch({
      detail: volume,
      type: MediaActionTypes.MEDIA_VOLUME_REQUEST,
    });
  };

  const effectiveVolume = mediaMuted ? 0 : mediaVolume;

  return (
    <div
      className={cn(
        "group flex items-center",
        expandable
          ? "gap-0 group-focus-within:gap-2 group-hover:gap-1.5"
          : "gap-1.5",
        className
      )}
      data-disabled={isDisabled ? "" : undefined}
      data-slot="media-player-volume-container"
    >
      <MediaPlayerTooltip shortcut="M" tooltip="Volume">
        <Button
          aria-controls={`${context.mediaId} ${sliderId}`}
          aria-label={mediaMuted ? "Unmute" : "Mute"}
          aria-pressed={mediaMuted}
          data-slot="media-player-volume-trigger"
          data-state={mediaMuted ? "on" : "off"}
          disabled={isDisabled}
          id={volumeTriggerId}
          onClick={onMute}
          size="sm"
          type="button"
          variant="ghost"
        >
          {mediaVolumeLevel === "off" || mediaMuted ? (
            <VolumeXIcon />
          ) : mediaVolumeLevel === "high" ? (
            <Volume2Icon />
          ) : (
            <Volume1Icon />
          )}
        </Button>
      </MediaPlayerTooltip>
      <Slider
        aria-controls={context.mediaId}
        aria-valuetext={`${Math.round(effectiveVolume * 100)}% volume`}
        data-slider=""
        data-slot="media-player-volume"
        id={sliderId}
        {...volumeProps}
        className={cn(
          "**:data-[slot=slider-control]:min-w-0",
          // Width — match canonical's data-orientation variant so twMerge resolves correctly
          "transition-[width,opacity] duration-200 ease-in-out",
          expandable
            ? cn(
                "w-0 opacity-0 data-[orientation=horizontal]:w-0",
                "group-focus-within:w-16 group-focus-within:opacity-100 group-focus-within:data-[orientation=horizontal]:w-16",
                "group-hover:w-16 group-hover:opacity-100 group-hover:data-[orientation=horizontal]:w-16"
              )
            : "w-16 data-[orientation=horizontal]:w-16",
          className
        )}
        disabled={isDisabled}
        max={1}
        min={0}
        onValueChange={onVolumeChange}
        onValueCommitted={onVolumeCommit}
        step={0.1}
        value={[effectiveVolume]}
      />
    </div>
  );
}
