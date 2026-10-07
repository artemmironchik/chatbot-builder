"use client";

import {
  MediaActionTypes,
  timeUtils,
  useMediaDispatch,
  useMediaSelector as useMediaPlayer,
} from "media-chrome/react/media-store";
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  SliderBuffered,
  SliderControl,
  SliderHoverRange,
  SliderIndicator,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from "~/ui/slider";

import { cn } from "~/lib/cn";

import {
  SEEK_COLLISION_PADDING,
  SEEK_HOVER_PERCENT,
  SEEK_NAME,
  SEEK_TOOLTIP_WIDTH_FALLBACK,
  SEEK_TOOLTIP_X,
  SEEK_TOOLTIP_Y,
  SPRITE_CONTAINER_HEIGHT,
  SPRITE_CONTAINER_WIDTH,
} from "./constants";
import { useMediaPlayerContext, useStoreContext } from "./context";
import { MediaPlayerPortal } from "./media-player-portal";
import type { MediaPlayerSeekProps, SeekState } from "./types";

export function MediaPlayerSeek(props: MediaPlayerSeekProps) {
  const {
    withTime = false,
    withoutChapter = false,
    withoutTooltip = false,
    tooltipTimeVariant = "current",
    tooltipThumbnailSrc,
    tooltipSideOffset,
    tooltipCollisionPadding = SEEK_COLLISION_PADDING,
    tooltipCollisionBoundary,
    className,
    disabled,
    ...seekProps
  } = props;

  const context = useMediaPlayerContext(SEEK_NAME);
  const store = useStoreContext(SEEK_NAME);
  const dispatch = useMediaDispatch();
  const mediaCurrentTime = useMediaPlayer(
    (state) => state.mediaCurrentTime ?? 0
  );
  const [seekableStart = 0, seekableEnd = 0] = useMediaPlayer(
    (state) => state.mediaSeekable ?? [0, 0]
  );
  const mediaBuffered = useMediaPlayer((state) => state.mediaBuffered ?? []);
  const mediaEnded = useMediaPlayer((state) => state.mediaEnded ?? false);

  const chapterCues = useMediaPlayer((state) => state.mediaChaptersCues ?? []);
  const mediaPreviewTime = useMediaPlayer((state) => state.mediaPreviewTime);
  const mediaPreviewImage = useMediaPlayer((state) => state.mediaPreviewImage);
  const mediaPreviewCoords = useMediaPlayer(
    (state) => state.mediaPreviewCoords
  );

  const seekRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const justCommittedRef = useRef<boolean>(false);

  const hoverTimeRef = useRef(0);
  const tooltipXRef = useRef(0);
  const tooltipYRef = useRef(0);
  const seekRectRef = useRef<DOMRect | null>(null);
  const collisionDataRef = useRef<{
    padding: { top: number; right: number; bottom: number; left: number };
    boundaries: Element[];
  } | null>(null);

  const [seekState, setSeekState] = useState<SeekState>({
    hasInitialPosition: false,
    isHovering: false,
    pendingSeekTime: null,
  });

  const rafIdRef = useRef<number | null>(null);
  const seekThrottleRef = useRef<number | null>(null);
  const hoverTimeoutRef = useRef<number | null>(null);
  const lastPointerXRef = useRef<number>(0);
  const lastPointerYRef = useRef<number>(0);
  const previewDebounceRef = useRef<number | null>(null);
  const pointerEnterTimeRef = useRef<number>(0);
  const horizontalMovementRef = useRef<number>(0);
  const verticalMovementRef = useRef<number>(0);
  const lastSeekCommitTimeRef = useRef<number>(0);

  const timeCache = useRef<Map<number, string>>(new Map());

  const displayValue = seekState.pendingSeekTime ?? mediaCurrentTime;

  const isDisabled = disabled || context.disabled;
  const tooltipDisabled =
    withoutTooltip || context.withoutTooltip || store.getState().menuOpen;

  const currentTooltipSideOffset =
    tooltipSideOffset ?? context.tooltipSideOffset;

  const getCachedTime = (time: number, duration: number) => {
    const roundedTime = Math.floor(time);
    const key = roundedTime + duration * 10_000;

    if (timeCache.current.has(key)) {
      return timeCache.current.get(key) as string;
    }

    const formatted = timeUtils.formatTime(time, duration);
    timeCache.current.set(key, formatted);

    if (timeCache.current.size > 100) {
      timeCache.current.clear();
    }

    return formatted;
  };

  const currentTime = getCachedTime(displayValue, seekableEnd);
  const duration = getCachedTime(seekableEnd, seekableEnd);
  const remainingTime = getCachedTime(seekableEnd - displayValue, seekableEnd);

  const onCollisionDataUpdate = () => {
    if (collisionDataRef.current) return collisionDataRef.current;

    const padding =
      typeof tooltipCollisionPadding === "number"
        ? {
            bottom: tooltipCollisionPadding,
            left: tooltipCollisionPadding,
            right: tooltipCollisionPadding,
            top: tooltipCollisionPadding,
          }
        : { bottom: 0, left: 0, right: 0, top: 0, ...tooltipCollisionPadding };

    const boundaries = tooltipCollisionBoundary
      ? Array.isArray(tooltipCollisionBoundary)
        ? tooltipCollisionBoundary
        : [tooltipCollisionBoundary]
      : ([context.rootRef.current].filter(Boolean) as Element[]);

    collisionDataRef.current = { boundaries, padding };
    return collisionDataRef.current;
  };

  const getCurrentChapterCue = (time: number) => {
    if (withoutChapter || chapterCues.length === 0) return null;
    return chapterCues.find((c) => time >= c.startTime && time < c.endTime);
  };

  const getThumbnail = (time: number) => {
    if (tooltipDisabled) return null;

    if (tooltipThumbnailSrc) {
      const src =
        typeof tooltipThumbnailSrc === "function"
          ? tooltipThumbnailSrc(time)
          : tooltipThumbnailSrc;
      return { coords: null, src };
    }

    if (
      mediaPreviewTime !== undefined &&
      Math.abs(time - mediaPreviewTime) < 0.1 &&
      mediaPreviewImage
    ) {
      return {
        coords: mediaPreviewCoords ?? null,
        src: mediaPreviewImage,
      };
    }

    return null;
  };

  const onPreviewUpdate = (time: number) => {
    if (tooltipDisabled) return;

    if (previewDebounceRef.current) {
      cancelAnimationFrame(previewDebounceRef.current);
    }

    previewDebounceRef.current = requestAnimationFrame(() => {
      dispatch({
        detail: time,
        type: MediaActionTypes.MEDIA_PREVIEW_REQUEST,
      });
      previewDebounceRef.current = null;
    });
  };

  const onTooltipPositionUpdate = (clientX: number) => {
    if (!seekRef.current) return;

    const tooltipWidth =
      tooltipRef.current?.offsetWidth ?? SEEK_TOOLTIP_WIDTH_FALLBACK;

    let x = clientX;
    const y = seekRectRef.current?.top ?? 0;

    const collisionData = onCollisionDataUpdate();
    const halfTooltipWidth = tooltipWidth / 2;

    let minLeft = 0;
    let maxRight = window.innerWidth;

    for (const boundary of collisionData.boundaries) {
      const boundaryRect = boundary.getBoundingClientRect();
      minLeft = Math.max(
        minLeft,
        boundaryRect.left + collisionData.padding.left
      );
      maxRight = Math.min(
        maxRight,
        boundaryRect.right - collisionData.padding.right
      );
    }

    if (x - halfTooltipWidth < minLeft) {
      x = minLeft + halfTooltipWidth;
    } else if (x + halfTooltipWidth > maxRight) {
      x = maxRight - halfTooltipWidth;
    }

    const viewportPadding = SEEK_COLLISION_PADDING;
    if (x - halfTooltipWidth < viewportPadding) {
      x = viewportPadding + halfTooltipWidth;
    } else if (x + halfTooltipWidth > window.innerWidth - viewportPadding) {
      x = window.innerWidth - viewportPadding - halfTooltipWidth;
    }

    tooltipXRef.current = x;
    tooltipYRef.current = y;

    if (tooltipRef.current) {
      tooltipRef.current.style.setProperty(SEEK_TOOLTIP_X, `${x}px`);
      tooltipRef.current.style.setProperty(SEEK_TOOLTIP_Y, `${y}px`);
    }

    if (!seekState.hasInitialPosition) {
      setSeekState((prev) => ({ ...prev, hasInitialPosition: true }));
    }
  };

  const onHoverProgressUpdate = () => {
    if (!seekRef.current || seekableEnd <= 0) return;

    const hoverFraction = Math.min(1, hoverTimeRef.current / seekableEnd);
    seekRef.current.style.setProperty(
      SEEK_HOVER_PERCENT,
      hoverFraction.toFixed(4)
    );
  };

  useEffect(() => {
    if (seekState.pendingSeekTime !== null) {
      const diff = Math.abs(mediaCurrentTime - seekState.pendingSeekTime);
      if (diff < 0.5) {
        setSeekState((prev) => ({ ...prev, pendingSeekTime: null }));
      }
    }
  }, [mediaCurrentTime, seekState.pendingSeekTime]);

  useEffect(() => {
    if (!seekState.isHovering || tooltipDisabled) return;

    function onScroll() {
      setSeekState((prev) => ({
        ...prev,
        hasInitialPosition: false,
        isHovering: false,
      }));
      dispatch({
        detail: undefined,
        type: MediaActionTypes.MEDIA_PREVIEW_REQUEST,
      });
    }

    document.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("scroll", onScroll);
    };
  }, [dispatch, seekState.isHovering, tooltipDisabled]);

  const bufferedProgress = (() => {
    if (mediaBuffered.length === 0 || seekableEnd <= 0) return 0;

    if (mediaEnded) return 1;

    const containingRange = mediaBuffered.find(
      ([start, end]) => start <= mediaCurrentTime && mediaCurrentTime <= end
    );

    if (containingRange) {
      return Math.min(1, containingRange[1] / seekableEnd);
    }

    return Math.min(1, seekableStart / seekableEnd);
  })();

  const onPointerEnter = () => {
    if (seekRef.current) {
      seekRectRef.current = seekRef.current.getBoundingClientRect();
    }

    collisionDataRef.current = null;
    pointerEnterTimeRef.current = Date.now();
    horizontalMovementRef.current = 0;
    verticalMovementRef.current = 0;

    if (seekableEnd > 0) {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }

      if (!tooltipDisabled) {
        if (lastPointerXRef.current && seekRectRef.current) {
          const clientX = Math.max(
            seekRectRef.current.left,
            Math.min(lastPointerXRef.current, seekRectRef.current.right)
          );
          onTooltipPositionUpdate(clientX);
        }
      }
    }
  };

  const onPointerLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (previewDebounceRef.current) {
      cancelAnimationFrame(previewDebounceRef.current);
      previewDebounceRef.current = null;
    }

    setSeekState((prev) => ({
      ...prev,
      hasInitialPosition: false,
      isHovering: false,
    }));

    justCommittedRef.current = false;
    seekRectRef.current = null;
    collisionDataRef.current = null;

    pointerEnterTimeRef.current = 0;
    horizontalMovementRef.current = 0;
    verticalMovementRef.current = 0;
    lastPointerXRef.current = 0;
    lastPointerYRef.current = 0;
    lastSeekCommitTimeRef.current = 0;

    if (!tooltipDisabled) {
      dispatch({
        detail: undefined,
        type: MediaActionTypes.MEDIA_PREVIEW_REQUEST,
      });
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (seekableEnd <= 0) return;

    if (!seekRectRef.current && seekRef.current) {
      seekRectRef.current = seekRef.current.getBoundingClientRect();
    }

    if (!seekRectRef.current) return;

    const currentX = event.clientX;
    const currentY = event.clientY;

    if (lastPointerXRef.current !== 0 && lastPointerYRef.current !== 0) {
      const deltaX = Math.abs(currentX - lastPointerXRef.current);
      const deltaY = Math.abs(currentY - lastPointerYRef.current);

      horizontalMovementRef.current += deltaX;
      verticalMovementRef.current += deltaY;
    }

    lastPointerXRef.current = currentX;
    lastPointerYRef.current = currentY;

    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
    }

    rafIdRef.current = requestAnimationFrame(() => {
      const wasJustCommitted = justCommittedRef.current;
      if (wasJustCommitted) {
        justCommittedRef.current = false;
      }

      const seekRect = seekRectRef.current;
      if (!seekRect) {
        rafIdRef.current = null;
        return;
      }

      const clientX = lastPointerXRef.current;
      const offsetXOnSeekBar = Math.max(
        0,
        Math.min(clientX - seekRect.left, seekRect.width)
      );
      const relativeX = offsetXOnSeekBar / seekRect.width;
      const calculatedHoverTime = relativeX * seekableEnd;

      hoverTimeRef.current = calculatedHoverTime;

      onHoverProgressUpdate();

      const wasHovering = seekState.isHovering;
      const isCurrentlyHovering =
        clientX >= seekRect.left && clientX <= seekRect.right;

      const timeHovering = Date.now() - pointerEnterTimeRef.current;
      const totalMovement =
        horizontalMovementRef.current + verticalMovementRef.current;
      const horizontalRatio =
        totalMovement > 0 ? horizontalMovementRef.current / totalMovement : 0;

      const timeSinceSeekCommit = Date.now() - lastSeekCommitTimeRef.current;
      const isInSeekCooldown = timeSinceSeekCommit < 300;

      const shouldShowTooltip =
        !(wasJustCommitted || isInSeekCooldown) &&
        (timeHovering > 150 ||
          horizontalRatio > 0.6 ||
          (totalMovement < 10 && timeHovering > 50));

      if (
        !wasHovering &&
        isCurrentlyHovering &&
        shouldShowTooltip &&
        !tooltipDisabled
      ) {
        setSeekState((prev) => ({ ...prev, isHovering: true }));
      }

      if (!tooltipDisabled) {
        onPreviewUpdate(calculatedHoverTime);

        if (isCurrentlyHovering && (wasHovering || shouldShowTooltip)) {
          onTooltipPositionUpdate(clientX);
        }
      }

      rafIdRef.current = null;
    });
  };

  const onSeek = (value: number | readonly number[]) => {
    const time = (Array.isArray(value) ? value[0] : value) ?? 0;

    setSeekState((prev) => ({ ...prev, pendingSeekTime: time }));

    if (!store.getState().dragging) {
      store.setState("dragging", true);
    }

    if (seekThrottleRef.current) {
      cancelAnimationFrame(seekThrottleRef.current);
    }

    seekThrottleRef.current = requestAnimationFrame(() => {
      dispatch({
        detail: time,
        type: MediaActionTypes.MEDIA_SEEK_REQUEST,
      });
      seekThrottleRef.current = null;
    });
  };

  const onSeekCommit = (value: number | readonly number[]) => {
    const time = (Array.isArray(value) ? value[0] : value) ?? 0;

    if (seekThrottleRef.current) {
      cancelAnimationFrame(seekThrottleRef.current);
      seekThrottleRef.current = null;
    }

    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (previewDebounceRef.current) {
      cancelAnimationFrame(previewDebounceRef.current);
      previewDebounceRef.current = null;
    }

    setSeekState((prev) => ({
      ...prev,
      hasInitialPosition: false,
      isHovering: false,
      pendingSeekTime: time,
    }));

    justCommittedRef.current = true;
    collisionDataRef.current = null;
    lastSeekCommitTimeRef.current = Date.now();

    // Reset movement tracking after seek commit
    pointerEnterTimeRef.current = Date.now();
    horizontalMovementRef.current = 0;
    verticalMovementRef.current = 0;

    if (store.getState().dragging) {
      store.setState("dragging", false);
    }

    dispatch({
      detail: time,
      type: MediaActionTypes.MEDIA_SEEK_REQUEST,
    });

    dispatch({
      detail: undefined,
      type: MediaActionTypes.MEDIA_PREVIEW_REQUEST,
    });
  };

  useEffect(
    () => () => {
      if (seekThrottleRef.current) {
        cancelAnimationFrame(seekThrottleRef.current);
      }
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      if (previewDebounceRef.current) {
        cancelAnimationFrame(previewDebounceRef.current);
      }
    },
    []
  );

  const currentChapterCue = getCurrentChapterCue(hoverTimeRef.current);
  const thumbnail = getThumbnail(hoverTimeRef.current);
  const hoverTime = getCachedTime(hoverTimeRef.current, seekableEnd);

  const chapterSeparators = (() => {
    if (withoutChapter || chapterCues.length <= 1 || seekableEnd <= 0) {
      return null;
    }

    return chapterCues.slice(1).map((chapterCue, index) => {
      const position = (chapterCue.startTime / seekableEnd) * 100;

      return (
        <div
          aria-hidden="true"
          className="absolute top-0 h-full bg-foreground"
          data-slot="media-player-seek-chapter-separator"
          key={`chapter-${index}-${chapterCue.startTime}`}
          role="presentation"
          style={{
            left: `${position}%`,
            transform: "translateX(-50%)",
            width: ".1563rem",
          }}
        />
      );
    });
  })();

  const spriteStyle: CSSProperties = (() => {
    if (!(thumbnail?.coords && thumbnail?.src)) {
      return {};
    }

    const coordX = thumbnail.coords[0];
    const coordY = thumbnail.coords[1];

    const spriteWidth = Number.parseFloat(thumbnail.coords[2] ?? "0");
    const spriteHeight = Number.parseFloat(thumbnail.coords[3] ?? "0");

    const scaleX = spriteWidth > 0 ? SPRITE_CONTAINER_WIDTH / spriteWidth : 1;
    const scaleY =
      spriteHeight > 0 ? SPRITE_CONTAINER_HEIGHT / spriteHeight : 1;
    const scale = Math.min(scaleX, scaleY);

    return {
      backgroundImage: `url(${thumbnail.src})`,
      backgroundPosition: `-${coordX}px -${coordY}px`,
      backgroundRepeat: "no-repeat",
      height: `${spriteHeight}px`,
      transform: `scale(${scale})`,
      transformOrigin: "top left",
      width: `${spriteWidth}px`,
    };
  })();

  const SeekSlider = (
    <div className="relative w-full" data-slot="media-player-seek-container">
      <SliderRoot
        aria-controls={context.mediaId}
        aria-valuetext={`${currentTime} of ${duration}`}
        data-hovering={seekState.isHovering ? "" : undefined}
        data-slider=""
        data-slot="media-player-seek"
        disabled={isDisabled}
        {...seekProps}
        className={className}
        max={seekableEnd > seekableStart ? seekableEnd : seekableStart + 1}
        min={seekableStart}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerMove={onPointerMove}
        onValueChange={onSeek}
        onValueCommitted={onSeekCommit}
        ref={seekRef}
        step={0.01}
        value={[displayValue]}
      >
        <SliderControl>
          <SliderTrack>
            <SliderBuffered
              style={{ transform: `scaleX(${bufferedProgress})` }}
            />
            <SliderIndicator />
            {seekState.isHovering && seekableEnd > 0 && (
              <SliderHoverRange
                style={{
                  transform: `scaleX(var(${SEEK_HOVER_PERCENT}, 0))`,
                  transition: "opacity 150ms ease-out",
                }}
              />
            )}
            {chapterSeparators}
          </SliderTrack>
          <SliderThumb index={0} />
        </SliderControl>
      </SliderRoot>
      {!(withoutTooltip || context.withoutTooltip) &&
        seekState.isHovering &&
        seekableEnd > 0 && (
          <MediaPlayerPortal>
            <div
              className="backface-hidden contain-[layout_style] pointer-events-none z-50 [transition:opacity_150ms_ease-in-out]"
              ref={tooltipRef}
              style={{
                left: `var(${SEEK_TOOLTIP_X}, 0rem)`,
                opacity: seekState.hasInitialPosition ? 1 : 0,
                position: "fixed" as const,
                top: `var(${SEEK_TOOLTIP_Y}, 0rem)`,
                transform: `translateX(-50%) translateY(calc(-100% - ${currentTooltipSideOffset}px))`,
                visibility: seekState.hasInitialPosition ? "visible" : "hidden",
              }}
            >
              <div
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-md border bg-background text-foreground shadow-sm",
                  thumbnail && "min-h-10",
                  !thumbnail && currentChapterCue && "px-3 py-1.5"
                )}
              >
                {thumbnail?.src && (
                  <div
                    className="overflow-hidden rounded-md rounded-b-none"
                    data-slot="media-player-seek-thumbnail"
                    style={{
                      height: `${SPRITE_CONTAINER_HEIGHT}px`,
                      width: `${SPRITE_CONTAINER_WIDTH}px`,
                    }}
                  >
                    {thumbnail.coords ? (
                      <div style={spriteStyle} />
                    ) : (
                      // biome-ignore lint/performance/noImgElement lint/correctness/useImageSize: dynamic thumbnail URLs, dimensions unknown
                      <img
                        alt={`Preview at ${hoverTime}`}
                        className="size-full object-cover"
                        src={thumbnail.src}
                      />
                    )}
                  </div>
                )}
                {currentChapterCue && (
                  <div
                    className="line-clamp-2 max-w-48 text-balance text-center text-xs"
                    data-slot="media-player-seek-chapter-title"
                  >
                    {currentChapterCue.text}
                  </div>
                )}
                <div
                  className={cn(
                    "whitespace-nowrap text-center text-xs tabular-nums",
                    thumbnail && "pb-1.5",
                    !(thumbnail || currentChapterCue) && "px-2.5 py-1"
                  )}
                  data-slot="media-player-seek-time"
                >
                  {tooltipTimeVariant === "progress"
                    ? `${hoverTime} / ${duration}`
                    : hoverTime}
                </div>
              </div>
            </div>
          </MediaPlayerPortal>
        )}
    </div>
  );

  if (withTime) {
    return (
      <div className="flex w-full items-center gap-2">
        <span className="text-sm tabular-nums">{currentTime}</span>
        {SeekSlider}
        <span className="text-sm tabular-nums">{remainingTime}</span>
      </div>
    );
  }

  return SeekSlider;
}
