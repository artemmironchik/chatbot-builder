"use client";

import { RepeatIcon } from "lucide-react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { useEffect, useState } from "react";

import { Button } from "~/ui/button";

import { useMediaPlayerContext } from "./context";
import { MediaPlayerTooltip } from "./media-player-tooltip";
import type { MediaPlayerLoopProps } from "./types";

export function MediaPlayerLoop(props: MediaPlayerLoopProps) {
  const { children, className, disabled, ...loopProps } = props;

  const context = useMediaPlayerContext("MediaPlayerLoop");
  const isDisabled = disabled || context.disabled;

  const [isLooping, setIsLooping] = useState(() => {
    const mediaElement = context.mediaRef.current;
    return mediaElement?.loop ?? false;
  });

  useEffect(() => {
    const mediaElement = context.mediaRef.current;
    if (!mediaElement) return;

    setIsLooping(mediaElement.loop);

    const checkLoop = () => setIsLooping(mediaElement.loop);
    const observer = new MutationObserver(checkLoop);
    observer.observe(mediaElement, {
      attributeFilter: ["loop"],
      attributes: true,
    });

    return () => observer.disconnect();
  }, [context.mediaRef]);

  const onLoopToggle = (event: ReactMouseEvent<HTMLButtonElement>) => {
    props.onClick?.(event);
    if (event.defaultPrevented) return;

    const mediaElement = context.mediaRef.current;
    if (mediaElement) {
      const newLoopState = !mediaElement.loop;
      mediaElement.loop = newLoopState;
      setIsLooping(newLoopState);
    }
  };

  return (
    <MediaPlayerTooltip
      shortcut="R"
      tooltip={isLooping ? "Disable loop" : "Enable loop"}
    >
      <Button
        aria-controls={context.mediaId}
        aria-label={isLooping ? "Disable loop" : "Enable loop"}
        aria-pressed={isLooping}
        data-disabled={isDisabled ? "" : undefined}
        data-slot="media-player-loop"
        data-state={isLooping ? "on" : "off"}
        disabled={isDisabled}
        type="button"
        {...loopProps}
        className={className}
        onClick={onLoopToggle}
        size="sm"
        variant="ghost"
      >
        {children ??
          (isLooping ? (
            <RepeatIcon className="text-muted-foreground" />
          ) : (
            <RepeatIcon />
          ))}
      </Button>
    </MediaPlayerTooltip>
  );
}
