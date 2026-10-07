"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  AlertTriangleIcon,
  Loader2Icon,
  RefreshCcwIcon,
  RotateCcwIcon,
} from "lucide-react";
import { useMediaSelector as useMediaPlayer } from "media-chrome/react/media-store";
import { useId, useState } from "react";

import { Button } from "~/ui/button";

import { cn } from "~/lib/cn";

import { useMediaPlayerContext } from "./context";
import type { MediaPlayerErrorProps } from "./types";

export function MediaPlayerError(props: MediaPlayerErrorProps) {
  const {
    error: errorProp,
    label,
    description,
    onRetry: onRetryProp,
    onReload: onReloadProp,
    render,
    className,
    children,
    ...errorProps
  } = props;

  const context = useMediaPlayerContext("MediaPlayerError");
  const isFullscreen = useMediaPlayer(
    (state) => state.mediaIsFullscreen ?? false
  );
  const mediaError = useMediaPlayer((state) => state.mediaError);

  const error = errorProp ?? mediaError;

  const labelId = useId();
  const descriptionId = useId();

  const [actionState, setActionState] = useState<{
    retryPending: boolean;
    reloadPending: boolean;
  }>({
    reloadPending: false,
    retryPending: false,
  });

  const onRetry = () => {
    setActionState((prev) => ({ ...prev, retryPending: true }));

    requestAnimationFrame(() => {
      const mediaElement = context.mediaRef.current;
      if (!mediaElement) {
        setActionState((prev) => ({ ...prev, retryPending: false }));
        return;
      }

      if (onRetryProp) {
        onRetryProp();
      } else {
        const currentSrc = mediaElement.currentSrc ?? mediaElement.src;
        if (currentSrc) {
          mediaElement.load();
        }
      }

      setActionState((prev) => ({ ...prev, retryPending: false }));
    });
  };

  const onReload = () => {
    setActionState((prev) => ({ ...prev, reloadPending: true }));

    requestAnimationFrame(() => {
      if (onReloadProp) {
        onReloadProp();
      } else {
        window.location.reload();
      }
    });
  };

  const errorLabel = (() => {
    if (label) return label;

    if (!error) return "Playback Error";

    const labelMap: Record<number, string> = {
      [MediaError.MEDIA_ERR_ABORTED]: "Playback Interrupted",
      [MediaError.MEDIA_ERR_NETWORK]: "Connection Problem",
      [MediaError.MEDIA_ERR_DECODE]: "Media Error",
      [MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED]: "Unsupported Format",
    };

    return labelMap[error.code] ?? "Playback Error";
  })();

  const errorDescription = (() => {
    if (description) return description;

    if (!error) return "An unknown error occurred";

    const descriptionMap: Record<number, string> = {
      [MediaError.MEDIA_ERR_ABORTED]: "Media playback was aborted",
      [MediaError.MEDIA_ERR_NETWORK]:
        "A network error occurred while loading the media",
      [MediaError.MEDIA_ERR_DECODE]:
        "An error occurred while decoding the media",
      [MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED]:
        "The media format is not supported",
    };

    return descriptionMap[error.code] ?? "An unknown error occurred";
  })();

  const rendered = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-describedby": descriptionId,
        "aria-labelledby": labelId,
        "aria-live": "assertive" as const,
        children: children ?? (
          <div className="flex max-w-md flex-col items-center gap-4 px-6 py-8 text-center">
            <AlertTriangleIcon className="size-12 text-destructive" />
            <div className="flex flex-col gap-px text-center">
              <h3 className="font-semibold text-xl tracking-tight">
                {errorLabel}
              </h3>
              <p className="text-balance text-muted-foreground text-sm leading-relaxed">
                {errorDescription}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                disabled={actionState.retryPending}
                onClick={onRetry}
                size="sm"
                variant="secondary"
              >
                {actionState.retryPending ? (
                  <Loader2Icon className="animate-spin" />
                ) : (
                  <RefreshCcwIcon />
                )}
                Try again
              </Button>
              <Button
                disabled={actionState.reloadPending}
                onClick={onReload}
                size="sm"
                variant="outline"
              >
                {actionState.reloadPending ? (
                  <Loader2Icon className="animate-spin" />
                ) : (
                  <RotateCcwIcon />
                )}
                Reload page
              </Button>
            </div>
          </div>
        ),
        className: cn(
          "pointer-events-auto absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 text-white backdrop-blur-sm",
          className
        ),
        role: "alert",
      },
      errorProps
    ),
    render,
    state: {
      slot: "media-player-error",
      state: isFullscreen ? "fullscreen" : "windowed",
    },
  });

  if (!error) return null;

  return rendered;
}
