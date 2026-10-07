"use client";

import { DownloadIcon } from "lucide-react";
import type { ComponentProps, MouseEvent as ReactMouseEvent } from "react";

import { Button } from "~/ui/button";

import { useMediaPlayerContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";

export function MediaPlayerDownload(props: ComponentProps<typeof Button>) {
  const { children, className, disabled, ...downloadProps } = props;

  const context = useMediaPlayerContext("MediaPlayerDownload");

  const isDisabled = disabled || context.disabled;

  const onDownload = (event: ReactMouseEvent<HTMLButtonElement>) => {
    props.onClick?.(event);

    if (event.defaultPrevented) return;

    const mediaElement = context.mediaRef.current;

    if (!mediaElement?.currentSrc) return;

    const link = document.createElement("a");
    link.href = mediaElement.currentSrc;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <MediaPlayerTooltip shortcut="D" tooltip="Download">
      <Button
        aria-controls={context.mediaId}
        aria-label="Download"
        data-disabled={isDisabled ? "" : undefined}
        data-slot="media-player-download"
        disabled={isDisabled}
        type="button"
        {...downloadProps}
        className={className}
        onClick={onDownload}
        size="sm"
        variant="ghost"
      >
        {children ?? <DownloadIcon />}
      </Button>
    </MediaPlayerTooltip>
  );
}
