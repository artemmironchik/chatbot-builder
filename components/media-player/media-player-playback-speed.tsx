"use client";

import { CheckIcon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import type { ComponentProps } from "react";

import { buttonVariants } from "~/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";

import { cn } from "~/lib/cn";

import {
  FLOATING_MENU_SIDE_OFFSET,
  PLAYBACK_SPEED_NAME,
  SPEEDS,
} from "./constants";
import { useMediaPlayerContext, useStoreContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";
import type { MediaPlayerPlaybackSpeedProps } from "./types";

export function MediaPlayerPlaybackSpeed(props: MediaPlayerPlaybackSpeedProps) {
  const {
    open,
    defaultOpen,
    onOpenChange: onOpenChangeProp,
    sideOffset = FLOATING_MENU_SIDE_OFFSET,
    speeds = SPEEDS,
    modal = false,
    className,
    disabled,
    ...playbackSpeedProps
  } = props;

  const context = useMediaPlayerContext(PLAYBACK_SPEED_NAME);
  const store = useStoreContext(PLAYBACK_SPEED_NAME);
  const dispatch = useMediaDispatch();
  const mediaPlaybackRate = useMediaPlayer(
    (state) => state.mediaPlaybackRate ?? 1
  );

  const isDisabled = disabled || context.disabled;

  const onPlaybackRateChange = (rate: number) => {
    dispatch({
      detail: rate,
      type: MediaActionTypes.MEDIA_PLAYBACK_RATE_REQUEST,
    });
  };

  const onOpenChange = (open: boolean) => {
    store.setState("menuOpen", open);
    onOpenChangeProp?.(open);
  };

  return (
    <DropdownMenu
      defaultOpen={defaultOpen}
      modal={modal}
      onOpenChange={onOpenChange}
      open={open}
    >
      <MediaPlayerTooltip shortcut={["<", ">"]} tooltip="Playback speed">
        <DropdownMenuTrigger
          aria-controls={context.mediaId}
          disabled={isDisabled}
          type="button"
          {...(playbackSpeedProps as ComponentProps<
            typeof DropdownMenuTrigger
          >)}
          className={cn(
            buttonVariants({ size: "sm", variant: "ghost" }),
            "min-w-16 aria-expanded:bg-accent/50",
            className
          )}
        >
          {mediaPlaybackRate}x
        </DropdownMenuTrigger>
      </MediaPlayerTooltip>
      <DropdownMenuContent
        align="center"
        className="min-w-(--anchor-width) data-[side=top]:mb-3.5"
        portalProps={{ container: context.portalContainer as HTMLElement }}
        sideOffset={sideOffset}
      >
        {speeds.map((speed) => (
          <DropdownMenuItem
            className="justify-between"
            key={speed}
            onClick={() => onPlaybackRateChange(speed)}
          >
            {speed}x{mediaPlaybackRate === speed && <CheckIcon />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
