"use client";

import { CheckIcon, SettingsIcon } from "lucide-react";
import {
  MediaActionTypes,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import type { ComponentProps } from "react";

import { Badge } from "~/ui/badge";
import { buttonVariants } from "~/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";

import { cn } from "~/lib/cn";

import { FLOATING_MENU_SIDE_OFFSET, SETTINGS_NAME, SPEEDS } from "./constants";
import { useMediaPlayerContext, useStoreContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";
import type { MediaPlayerSettingsProps } from "./types";

export function MediaPlayerSettings(props: MediaPlayerSettingsProps) {
  const {
    open,
    defaultOpen,
    onOpenChange: onOpenChangeProp,
    sideOffset = FLOATING_MENU_SIDE_OFFSET,
    speeds = SPEEDS,
    modal = false,
    className,
    disabled,
    ...settingsProps
  } = props;

  const context = useMediaPlayerContext(SETTINGS_NAME);
  const store = useStoreContext(SETTINGS_NAME);
  const dispatch = useMediaDispatch();

  const mediaPlaybackRate = useMediaPlayer(
    (state) => state.mediaPlaybackRate ?? 1
  );
  const mediaSubtitlesList = useMediaPlayer(
    (state) => state.mediaSubtitlesList ?? []
  );
  const mediaSubtitlesShowing = useMediaPlayer(
    (state) => state.mediaSubtitlesShowing ?? []
  );
  const mediaRenditionList = useMediaPlayer(
    (state) => state.mediaRenditionList ?? []
  );
  const selectedRenditionId = useMediaPlayer(
    (state) => state.mediaRenditionSelected
  );

  const isDisabled = disabled || context.disabled;
  const isSubtitlesActive = mediaSubtitlesShowing.length > 0;

  const onPlaybackRateChange = (rate: number) => {
    dispatch({
      detail: rate,
      type: MediaActionTypes.MEDIA_PLAYBACK_RATE_REQUEST,
    });
  };

  const onRenditionChange = (renditionId: string) => {
    dispatch({
      detail: renditionId === "auto" ? undefined : renditionId,
      type: MediaActionTypes.MEDIA_RENDITION_REQUEST,
    });
  };

  const onSubtitlesToggle = () => {
    dispatch({
      detail: false,
      type: MediaActionTypes.MEDIA_TOGGLE_SUBTITLES_REQUEST,
    });
  };

  const onShowSubtitleTrack = (
    subtitleTrack: (typeof mediaSubtitlesList)[number]
  ) => {
    dispatch({
      detail: false,
      type: MediaActionTypes.MEDIA_TOGGLE_SUBTITLES_REQUEST,
    });
    dispatch({
      detail: subtitleTrack,
      type: MediaActionTypes.MEDIA_SHOW_SUBTITLES_REQUEST,
    });
  };

  const selectedSubtitleLabel = (() => {
    if (!isSubtitlesActive) return "Off";
    if (mediaSubtitlesShowing.length > 0) {
      return mediaSubtitlesShowing[0]?.label ?? "On";
    }
    return "Off";
  })();

  const selectedRenditionLabel = (() => {
    if (!selectedRenditionId) return "Auto";

    const currentRendition = mediaRenditionList?.find(
      (rendition) => rendition.id === selectedRenditionId
    );
    if (!currentRendition) return "Auto";

    if (currentRendition.height) return `${currentRendition.height}p`;
    if (currentRendition.width) return `${currentRendition.width}p`;
    return currentRendition.id ?? "Auto";
  })();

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
      <MediaPlayerTooltip tooltip="Settings">
        <DropdownMenuTrigger
          aria-controls={context.mediaId}
          aria-label="Settings"
          data-disabled={isDisabled ? "" : undefined}
          data-slot="media-player-settings"
          disabled={isDisabled}
          type="button"
          {...(settingsProps as ComponentProps<typeof DropdownMenuTrigger>)}
          className={cn(
            buttonVariants({ size: "default", variant: "ghost" }),
            "aria-expanded:bg-accent/50",
            className
          )}
        >
          <SettingsIcon />
        </DropdownMenuTrigger>
      </MediaPlayerTooltip>
      <DropdownMenuContent
        align="end"
        className="w-56 data-[side=top]:mb-3.5"
        portalProps={{ container: context.portalContainer as HTMLElement }}
        side="top"
        sideOffset={sideOffset}
      >
        <DropdownMenuLabel className="sr-only">Settings</DropdownMenuLabel>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <span className="flex-1">Speed</span>
            <Badge className="rounded-sm" variant="outline">
              {mediaPlaybackRate}x
            </Badge>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {speeds.map((speed) => (
              <DropdownMenuItem
                className="justify-between"
                key={speed}
                onClick={() => onPlaybackRateChange(speed)}
              >
                {speed}x{mediaPlaybackRate === speed && <CheckIcon />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {context.isVideo && mediaRenditionList.length > 0 && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <span className="flex-1">Quality</span>
              <Badge className="rounded-sm" variant="outline">
                {selectedRenditionLabel}
              </Badge>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem
                className="justify-between"
                onClick={() => onRenditionChange("auto")}
              >
                Auto
                {!selectedRenditionId && <CheckIcon />}
              </DropdownMenuItem>
              {mediaRenditionList
                .slice()
                .sort((a, b) => {
                  const aHeight = a.height ?? 0;
                  const bHeight = b.height ?? 0;
                  return bHeight - aHeight;
                })
                .map((rendition) => {
                  const label = rendition.height
                    ? `${rendition.height}p`
                    : rendition.width
                      ? `${rendition.width}p`
                      : (rendition.id ?? "Unknown");

                  const selected = rendition.id === selectedRenditionId;

                  return (
                    <DropdownMenuItem
                      className="justify-between"
                      key={rendition.id}
                      onClick={() => onRenditionChange(rendition.id ?? "")}
                    >
                      {label}
                      {selected && <CheckIcon />}
                    </DropdownMenuItem>
                  );
                })}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <span className="flex-1">Captions</span>
            <Badge className="rounded-sm" variant="outline">
              {selectedSubtitleLabel}
            </Badge>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem
              className="justify-between"
              onClick={onSubtitlesToggle}
            >
              Off
              {!isSubtitlesActive && <CheckIcon />}
            </DropdownMenuItem>
            {mediaSubtitlesList.map((subtitleTrack) => {
              const isSelected = mediaSubtitlesShowing.some(
                (showingSubtitle) =>
                  showingSubtitle.label === subtitleTrack.label
              );
              return (
                <DropdownMenuItem
                  className="justify-between"
                  key={`${subtitleTrack.kind}-${subtitleTrack.label}-${subtitleTrack.language}`}
                  onClick={() => onShowSubtitleTrack(subtitleTrack)}
                >
                  {subtitleTrack.label}
                  {isSelected && <CheckIcon />}
                </DropdownMenuItem>
              );
            })}
            {mediaSubtitlesList.length === 0 && (
              <DropdownMenuItem disabled>
                No captions available
              </DropdownMenuItem>
            )}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
