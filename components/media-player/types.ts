import type { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactNode, RefObject } from "react";

import type { Button } from "~/ui/button";
import type { DropdownMenuContent } from "~/ui/dropdown-menu";
import type { Side } from "~/ui/lib/ui-types";
import type { SliderProps } from "~/ui/slider";
import type { Tooltip, TooltipContent } from "~/ui/tooltip";

export interface DivProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export type RootElement = HTMLDivElement;

export interface StoreState {
  controlsVisible: boolean;
  dragging: boolean;
  menuOpen: boolean;
  volumeIndicatorVisible: boolean;
}

export interface Store {
  getState: () => StoreState;
  notify: () => void;
  setState: (
    key: keyof StoreState,
    value: StoreState[keyof StoreState]
  ) => void;
  subscribe: (cb: () => void) => () => void;
}

export interface MediaPlayerContextValue {
  descriptionId: string;
  disabled: boolean;
  isVideo: boolean;
  labelId: string;
  mediaId: string;
  mediaRef: RefObject<HTMLVideoElement | HTMLAudioElement | null>;
  portalContainer: Element | DocumentFragment | null;
  rootRef: RefObject<RootElement | null>;
  tooltipDelayDuration: number;
  tooltipSideOffset: number;
  withoutTooltip: boolean;
}

export interface MediaPlayerProps
  extends Omit<DivProps, "onTimeUpdate" | "onVolumeChange"> {
  autoHide?: boolean;
  disabled?: boolean;
  label?: string;
  onEnded?: () => void;
  onFullscreenChange?: (fullscreen: boolean) => void;
  onMediaError?: (error: MediaError | null) => void;
  onMuted?: (muted: boolean) => void;
  onPause?: () => void;
  onPipError?: (error: unknown, state: "enter" | "exit") => void;
  onPlay?: () => void;
  onTimeUpdate?: (time: number) => void;
  onVolumeChange?: (volume: number) => void;
  tooltipDelayDuration?: number;
  tooltipSideOffset?: number;
  withoutTooltip?: boolean;
}

export interface MediaPlayerVideoProps
  extends ComponentProps<"video">,
    useRender.ComponentProps<"video"> {}

export interface MediaPlayerAudioProps
  extends ComponentProps<"audio">,
    useRender.ComponentProps<"audio"> {}

export interface MediaPlayerLoadingProps extends DivProps {
  delayMs?: number;
}

export interface MediaPlayerErrorProps extends DivProps {
  description?: string;
  error?: MediaError | null;
  label?: string;
  onReload?: () => void;
  onRetry?: () => void;
}

export interface MediaPlayerSeekBackwardProps
  extends ComponentProps<typeof Button> {
  seconds?: number;
}

export interface MediaPlayerSeekForwardProps
  extends ComponentProps<typeof Button> {
  seconds?: number;
}

export interface SeekState {
  hasInitialPosition: boolean;
  isHovering: boolean;
  pendingSeekTime: number | null;
}

export interface MediaPlayerSeekProps extends SliderProps {
  tooltipCollisionBoundary?: Element | Element[];
  tooltipCollisionPadding?: number | Partial<Record<Side, number>>;
  tooltipSideOffset?: number;
  tooltipThumbnailSrc?: string | ((time: number) => string);
  tooltipTimeVariant?: "current" | "progress";
  withoutChapter?: boolean;
  withoutTooltip?: boolean;
  withTime?: boolean;
}

export interface MediaPlayerVolumeProps extends SliderProps {
  expandable?: boolean;
}

export interface MediaPlayerTimeProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  variant?: "progress" | "remaining" | "duration";
}

export interface MediaPlayerPlaybackSpeedProps
  extends ComponentProps<typeof Button> {
  defaultOpen?: boolean;
  modal?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  sideOffset?: ComponentProps<typeof DropdownMenuContent>["sideOffset"];
  speeds?: number[];
}

export interface MediaPlayerLoopProps extends ComponentProps<typeof Button> {}

export interface MediaPlayerFullscreenProps
  extends ComponentProps<typeof Button> {}

export interface MediaPlayerPiPProps
  extends Omit<ComponentProps<typeof Button>, "children"> {
  children?: ReactNode | ((isPictureInPicture: boolean) => ReactNode);
  onPipError?: (error: unknown, state: "enter" | "exit") => void;
}

export interface MediaPlayerSettingsProps
  extends MediaPlayerPlaybackSpeedProps {}

export interface MediaPlayerPortalProps {
  children?: ReactNode;
  container?: Element | DocumentFragment | null;
}

export interface MediaPlayerTooltipProps
  extends ComponentProps<typeof Tooltip>,
    Pick<ComponentProps<typeof TooltipContent>, "sideOffset"> {
  shortcut?: string | string[];
  tooltip?: string;
}
