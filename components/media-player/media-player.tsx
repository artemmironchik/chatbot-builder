"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  MediaActionTypes,
  MediaProvider,
  useMediaDispatch,
  useMediaFullscreenRef,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";

import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

import {
  FLOATING_MENU_SIDE_OFFSET,
  ROOT_NAME,
  SEEK_STEP_LONG,
  SEEK_STEP_SHORT,
  SPEEDS,
} from "./constants";
import {
  MediaPlayerContext,
  StoreContext,
  useMediaPlayerStore,
  useStoreContext,
} from "./context";
import { MediaPlayerVolumeIndicator } from "./media-player-volume-indicator";
import type {
  MediaPlayerContextValue,
  MediaPlayerProps,
  RootElement,
  Store,
  StoreState,
} from "./types";

export function MediaPlayer(props: MediaPlayerProps) {
  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    controlsVisible: true,
    dragging: false,
    menuOpen: false,
    volumeIndicatorVisible: false,
  }));

  // kept: store identity must stay stable; closure binds notify/setState callbacks
  const store: Store = useMemo(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;
        stateRef.current[key] = value;
        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef]
  );

  return (
    <MediaProvider>
      <StoreContext.Provider value={store}>
        <MediaPlayerImpl {...props} />
      </StoreContext.Provider>
    </MediaProvider>
  );
}

function MediaPlayerImpl(props: MediaPlayerProps) {
  const {
    onPlay,
    onPause,
    onEnded,
    onTimeUpdate,
    onFullscreenChange,
    onVolumeChange,
    onMuted,
    onMediaError,
    onPipError,
    label,
    tooltipDelayDuration = 600,
    tooltipSideOffset = FLOATING_MENU_SIDE_OFFSET,
    render,
    autoHide = false,
    disabled = false,
    withoutTooltip = false,
    children,
    className,
    ref,
    ...rootImplProps
  } = props;

  const mediaId = useId();
  const labelId = useId();
  const descriptionId = useId();

  const rootRef = useRef<RootElement | null>(null);
  const fullscreenRef = useMediaFullscreenRef();
  const composedRef = useComposedRefs(ref, rootRef, fullscreenRef);

  const dispatch = useMediaDispatch();
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement | null>(null);

  const store = useStoreContext(ROOT_NAME);

  const controlsVisible = useMediaPlayerStore((state) => state.controlsVisible);
  const dragging = useMediaPlayerStore((state) => state.dragging);
  const menuOpen = useMediaPlayerStore((state) => state.menuOpen);

  const hideControlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastMouseMoveRef = useRef<number>(Date.now());
  const volumeIndicatorTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const mediaPaused = useMediaPlayer((state) => state.mediaPaused ?? true);
  const isFullscreen = useMediaPlayer(
    (state) => state.mediaIsFullscreen ?? false
  );

  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  const portalContainer = mounted
    ? isFullscreen
      ? rootRef.current
      : globalThis.document.body
    : null;

  const isVideo =
    (typeof HTMLVideoElement !== "undefined" &&
      mediaRef.current instanceof HTMLVideoElement) ||
    mediaRef.current?.tagName?.toLowerCase() === "mux-player";

  // kept: identity stability — used as dep of autoHide useEffect below
  const onControlsShow = useCallback(() => {
    store.setState("controlsVisible", true);
    lastMouseMoveRef.current = Date.now();

    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }

    if (autoHide && !mediaPaused && !menuOpen && !dragging) {
      hideControlsTimeoutRef.current = setTimeout(() => {
        store.setState("controlsVisible", false);
      }, 3000);
    }
  }, [store, autoHide, mediaPaused, menuOpen, dragging]);

  const onVolumeIndicatorTrigger = () => {
    if (menuOpen) return;

    store.setState("volumeIndicatorVisible", true);

    if (volumeIndicatorTimeoutRef.current) {
      clearTimeout(volumeIndicatorTimeoutRef.current);
    }

    volumeIndicatorTimeoutRef.current = setTimeout(() => {
      store.setState("volumeIndicatorVisible", false);
    }, 2000);

    if (autoHide) {
      onControlsShow();
    }
  };

  const onMouseLeave = (event: ReactMouseEvent<RootElement>) => {
    rootImplProps.onMouseLeave?.(event);

    if (event.defaultPrevented) return;

    if (autoHide && !mediaPaused && !menuOpen && !dragging) {
      store.setState("controlsVisible", false);
    }
  };

  const onMouseMove = (event: ReactMouseEvent<RootElement>) => {
    rootImplProps.onMouseMove?.(event);

    if (event.defaultPrevented) return;

    if (autoHide) {
      onControlsShow();
    }
  };

  useEffect(() => {
    if (mediaPaused || menuOpen || dragging) {
      store.setState("controlsVisible", true);
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
      return;
    }

    if (autoHide) {
      onControlsShow();
    }
  }, [
    store.setState,
    onControlsShow,
    autoHide,
    menuOpen,
    mediaPaused,
    dragging,
  ]);

  const onKeyDown = (event: ReactKeyboardEvent<RootElement>) => {
    if (disabled) return;

    rootImplProps.onKeyDown?.(event);

    if (event.defaultPrevented) return;

    const mediaElement = mediaRef.current;
    if (!mediaElement) return;

    const isMediaFocused = document.activeElement === mediaElement;
    const isPlayerFocused =
      document.activeElement?.closest('[data-slot="media-player"]') !== null;

    if (!(isMediaFocused || isPlayerFocused)) return;

    if (autoHide) onControlsShow();

    switch (event.key.toLowerCase()) {
      case " ":
      case "k":
        event.preventDefault();
        dispatch({
          type: mediaElement.paused
            ? MediaActionTypes.MEDIA_PLAY_REQUEST
            : MediaActionTypes.MEDIA_PAUSE_REQUEST,
        });
        break;

      case "f":
        event.preventDefault();
        dispatch({
          type: document.fullscreenElement
            ? MediaActionTypes.MEDIA_EXIT_FULLSCREEN_REQUEST
            : MediaActionTypes.MEDIA_ENTER_FULLSCREEN_REQUEST,
        });
        break;

      case "m": {
        event.preventDefault();
        if (isVideo) {
          onVolumeIndicatorTrigger();
        }
        dispatch({
          type: mediaElement.muted
            ? MediaActionTypes.MEDIA_UNMUTE_REQUEST
            : MediaActionTypes.MEDIA_MUTE_REQUEST,
        });
        break;
      }

      case "arrowright":
        event.preventDefault();
        if (
          isVideo ||
          (mediaElement instanceof HTMLAudioElement && event.shiftKey)
        ) {
          dispatch({
            detail: Math.min(
              mediaElement.duration,
              mediaElement.currentTime + SEEK_STEP_SHORT
            ),
            type: MediaActionTypes.MEDIA_SEEK_REQUEST,
          });
        }
        break;

      case "arrowleft":
        event.preventDefault();
        if (
          isVideo ||
          (mediaElement instanceof HTMLAudioElement && event.shiftKey)
        ) {
          dispatch({
            detail: Math.max(0, mediaElement.currentTime - SEEK_STEP_SHORT),
            type: MediaActionTypes.MEDIA_SEEK_REQUEST,
          });
        }
        break;

      case "arrowup":
        event.preventDefault();
        if (isVideo) {
          onVolumeIndicatorTrigger();
          dispatch({
            detail: Math.min(1, mediaElement.volume + 0.1),
            type: MediaActionTypes.MEDIA_VOLUME_REQUEST,
          });
        }
        break;

      case "arrowdown":
        event.preventDefault();
        if (isVideo) {
          onVolumeIndicatorTrigger();
          dispatch({
            detail: Math.max(0, mediaElement.volume - 0.1),
            type: MediaActionTypes.MEDIA_VOLUME_REQUEST,
          });
        }
        break;

      case "<": {
        event.preventDefault();
        const currentRate = mediaElement.playbackRate;
        const currentIndex = SPEEDS.indexOf(currentRate);
        const newIndex = Math.max(0, currentIndex - 1);
        const newRate = SPEEDS[newIndex] ?? 1;
        dispatch({
          detail: newRate,
          type: MediaActionTypes.MEDIA_PLAYBACK_RATE_REQUEST,
        });
        break;
      }

      case ">": {
        event.preventDefault();
        const currentRate = mediaElement.playbackRate;
        const currentIndex = SPEEDS.indexOf(currentRate);
        const newIndex = Math.min(SPEEDS.length - 1, currentIndex + 1);
        const newRate = SPEEDS[newIndex] ?? 1;
        dispatch({
          detail: newRate,
          type: MediaActionTypes.MEDIA_PLAYBACK_RATE_REQUEST,
        });
        break;
      }

      case "c":
        event.preventDefault();
        if (isVideo && mediaElement.textTracks.length > 0) {
          dispatch({
            type: MediaActionTypes.MEDIA_TOGGLE_SUBTITLES_REQUEST,
          });
        }
        break;

      case "d": {
        const hasDownload = mediaElement.querySelector(
          '[data-slot="media-player-download"]'
        );

        if (!hasDownload) break;

        event.preventDefault();
        if (mediaElement.currentSrc) {
          const link = document.createElement("a");
          link.href = mediaElement.currentSrc;
          link.download = "";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
        break;
      }

      case "p": {
        event.preventDefault();
        if (isVideo && "requestPictureInPicture" in mediaElement) {
          const isPip = document.pictureInPictureElement === mediaElement;
          dispatch({
            type: isPip
              ? MediaActionTypes.MEDIA_EXIT_PIP_REQUEST
              : MediaActionTypes.MEDIA_ENTER_PIP_REQUEST,
          });
          if (isPip) {
            document.exitPictureInPicture().catch((error) => {
              onPipError?.(error, "exit");
            });
          } else {
            mediaElement.requestPictureInPicture().catch((error) => {
              onPipError?.(error, "enter");
            });
          }
        }
        break;
      }

      case "r": {
        event.preventDefault();
        mediaElement.loop = !mediaElement.loop;
        break;
      }

      case "j": {
        event.preventDefault();
        dispatch({
          detail: Math.max(0, mediaElement.currentTime - SEEK_STEP_LONG),
          type: MediaActionTypes.MEDIA_SEEK_REQUEST,
        });
        break;
      }

      case "l": {
        event.preventDefault();
        dispatch({
          detail: Math.min(
            mediaElement.duration,
            mediaElement.currentTime + SEEK_STEP_LONG
          ),
          type: MediaActionTypes.MEDIA_SEEK_REQUEST,
        });
        break;
      }

      case "0":
      case "1":
      case "2":
      case "3":
      case "4":
      case "5":
      case "6":
      case "7":
      case "8":
      case "9": {
        event.preventDefault();
        const percent = Number.parseInt(event.key, 10) / 10;
        const seekTime = mediaElement.duration * percent;
        dispatch({
          detail: seekTime,
          type: MediaActionTypes.MEDIA_SEEK_REQUEST,
        });
        break;
      }

      case "home": {
        event.preventDefault();
        dispatch({
          detail: 0,
          type: MediaActionTypes.MEDIA_SEEK_REQUEST,
        });
        break;
      }

      case "end": {
        event.preventDefault();
        dispatch({
          detail: mediaElement.duration,
          type: MediaActionTypes.MEDIA_SEEK_REQUEST,
        });
        break;
      }
      default:
        break;
    }
  };

  const onKeyUp = (event: ReactKeyboardEvent<RootElement>) => {
    rootImplProps.onKeyUp?.(event);

    const key = event.key.toLowerCase();
    if (key === "arrowup" || key === "arrowdown" || key === "m") {
      onVolumeIndicatorTrigger();
    }
  };

  useEffect(() => {
    const mediaElement = mediaRef.current;
    if (!mediaElement) return;

    if (onPlay) mediaElement.addEventListener("play", onPlay);
    if (onPause) mediaElement.addEventListener("pause", onPause);
    if (onEnded) mediaElement.addEventListener("ended", onEnded);
    if (onTimeUpdate)
      mediaElement.addEventListener("timeupdate", () =>
        onTimeUpdate?.(mediaElement.currentTime)
      );
    if (onVolumeChange)
      mediaElement.addEventListener("volumechange", () => {
        onVolumeChange?.(mediaElement.volume);
        onMuted?.(mediaElement.muted);
      });
    if (onMediaError)
      mediaElement.addEventListener("error", () =>
        onMediaError?.(mediaElement.error)
      );
    if (onFullscreenChange) {
      document.addEventListener("fullscreenchange", () =>
        onFullscreenChange?.(!!document.fullscreenElement)
      );
    }

    return () => {
      if (onPlay) mediaElement.removeEventListener("play", onPlay);
      if (onPause) mediaElement.removeEventListener("pause", onPause);
      if (onEnded) mediaElement.removeEventListener("ended", onEnded);
      if (onTimeUpdate)
        mediaElement.removeEventListener("timeupdate", () =>
          onTimeUpdate?.(mediaElement.currentTime)
        );
      if (onVolumeChange)
        mediaElement.removeEventListener("volumechange", () => {
          onVolumeChange?.(mediaElement.volume);
          onMuted?.(mediaElement.muted);
        });
      if (onMediaError)
        mediaElement.removeEventListener("error", () =>
          onMediaError?.(mediaElement.error)
        );
      if (onFullscreenChange) {
        document.removeEventListener("fullscreenchange", () =>
          onFullscreenChange?.(!!document.fullscreenElement)
        );
      }
      if (volumeIndicatorTimeoutRef.current) {
        clearTimeout(volumeIndicatorTimeoutRef.current);
      }
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    };
  }, [
    onPlay,
    onPause,
    onEnded,
    onTimeUpdate,
    onVolumeChange,
    onMuted,
    onMediaError,
    onFullscreenChange,
  ]);

  const contextValue: MediaPlayerContextValue = {
    descriptionId,
    disabled,
    isVideo,
    labelId,
    mediaId,
    mediaRef,
    portalContainer,
    rootRef,
    tooltipDelayDuration,
    tooltipSideOffset,
    withoutTooltip,
  };

  return (
    <MediaPlayerContext.Provider value={contextValue}>
      {useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(
          {
            "aria-describedby": descriptionId,
            "aria-disabled": disabled,
            "aria-labelledby": labelId,
            children: (
              <>
                <span className="sr-only" id={labelId}>
                  {label ?? "Media player"}
                </span>
                <span className="sr-only" id={descriptionId}>
                  {isVideo
                    ? "Video player with custom controls for playback, volume, seeking, and more. Use space bar to play/pause, arrow keys (←/→) to seek, and arrow keys (↑/↓) to adjust volume."
                    : "Audio player with custom controls for playback, volume, seeking, and more. Use space bar to play/pause, Shift + arrow keys (←/→) to seek, and arrow keys (↑/↓) to adjust volume."}
                </span>
                {children}
                <MediaPlayerVolumeIndicator />
              </>
            ),
            className: cn(
              // Layout & Size
              "dark relative isolate flex flex-col overflow-hidden",
              // Shape & Border
              "rounded-lg bg-background outline-none",
              // Focus state
              "focus-visible:focus-ring focus-visible:border-ring",
              // Disabled state
              "data-disabled:disabled-state",
              // Child elements — video
              "[&_video]:relative [&_video]:object-contain",
              "data-[state=fullscreen]:[&_video]:size-full",
              // Fullscreen layout
              "in-[:fullscreen]:flex in-[:fullscreen]:h-full in-[:fullscreen]:max-h-screen",
              "in-[:fullscreen]:flex-col in-[:fullscreen]:justify-between",
              // Slider hitbox — extended pseudo above the bar must not block
              // pointer events on the underlying Track/Control, otherwise
              // click-to-seek/click-to-set is blocked everywhere outside the thumb.
              "**:data-slider:relative",
              "[&_[data-slider]::before]:pointer-events-none",
              "[&_[data-slider]::before]:absolute [&_[data-slider]::before]:inset-x-0",
              "[&_[data-slider]::before]:-top-4 [&_[data-slider]::before]:-bottom-2",
              "[&_[data-slider]::before]:z-10 [&_[data-slider]::before]:h-8",
              "[&_[data-slider]::before]:content-['']",
              // Webkit media text track display offsets
              "[&_video::-webkit-media-text-track-display]:top-auto!",
              "[&_video::-webkit-media-text-track-display]:bottom-[4%]!",
              "[&_video::-webkit-media-text-track-display]:mb-0!",
              "data-controls-visible:[&_video::-webkit-media-text-track-display]:bottom-[13%]!",
              "data-[state=fullscreen]:[&_video::-webkit-media-text-track-display]:bottom-[7%]!",
              "data-[state=fullscreen]:data-controls-visible:[&_video::-webkit-media-text-track-display]:bottom-[9%]!",
              className
            ),
            onKeyDown,
            onKeyUp,
            onMouseLeave,
            onMouseMove,
            ref: composedRef,
            tabIndex: disabled ? undefined : 0,
          },
          rootImplProps
        ),
        render,
        state: {
          "controls-visible": controlsVisible || undefined,
          disabled: disabled || undefined,
          slot: "media-player",
          state: isFullscreen ? "fullscreen" : "windowed",
        },
      })}
    </MediaPlayerContext.Provider>
  );
}
