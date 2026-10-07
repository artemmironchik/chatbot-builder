// Intentional barrel — exempt from the no-reexport rule in CLAUDE.md.
// Media-player is a 24+ piece compound component family designed to be
// consumed as a unit (parent + 15+ controls in a single file is typical).
// Direct-import boilerplate would dominate every consumer file.
export { useMediaPlayerStore } from "./context";
export { MediaPlayer } from "./media-player";
export { MediaPlayerAudio } from "./media-player-audio";
export { MediaPlayerCaptions } from "./media-player-captions";
export { MediaPlayerControls } from "./media-player-controls";
export { MediaPlayerControlsOverlay } from "./media-player-controls-overlay";
export { MediaPlayerDownload } from "./media-player-download";
export { MediaPlayerError } from "./media-player-error";
export { MediaPlayerFullscreen } from "./media-player-fullscreen";
export { MediaPlayerLoading } from "./media-player-loading";
export { MediaPlayerLoop } from "./media-player-loop";
export { MediaPlayerPiP } from "./media-player-pip";
export { MediaPlayerPlay } from "./media-player-play";
export { MediaPlayerPlaybackSpeed } from "./media-player-playback-speed";
export { MediaPlayerPortal } from "./media-player-portal";
export { MediaPlayerSeek } from "./media-player-seek";
export { MediaPlayerSeekBackward } from "./media-player-seek-backward";
export { MediaPlayerSeekForward } from "./media-player-seek-forward";
export { MediaPlayerSettings } from "./media-player-settings";
export { MediaPlayerTime } from "./media-player-time";
export { MediaPlayerTooltip } from "./media-player-tooltip";
export { MediaPlayerVideo } from "./media-player-video";
export { MediaPlayerVolume } from "./media-player-volume";
export { MediaPlayerVolumeIndicator } from "./media-player-volume-indicator";
export type {
  MediaPlayerAudioProps,
  MediaPlayerErrorProps,
  MediaPlayerFullscreenProps,
  MediaPlayerLoadingProps,
  MediaPlayerLoopProps,
  MediaPlayerPiPProps,
  MediaPlayerPlaybackSpeedProps,
  MediaPlayerPortalProps,
  MediaPlayerProps,
  MediaPlayerSeekBackwardProps,
  MediaPlayerSeekForwardProps,
  MediaPlayerSeekProps,
  MediaPlayerSettingsProps,
  MediaPlayerTimeProps,
  MediaPlayerTooltipProps,
  MediaPlayerVideoProps,
  MediaPlayerVolumeProps,
} from "./types";
