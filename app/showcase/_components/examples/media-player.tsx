"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  MediaPlayer,
  MediaPlayerAudio,
  MediaPlayerControls,
  MediaPlayerControlsOverlay,
  MediaPlayerFullscreen,
  MediaPlayerLoop,
  MediaPlayerPiP,
  MediaPlayerPlay,
  MediaPlayerPlaybackSpeed,
  MediaPlayerSeek,
  MediaPlayerSeekBackward,
  MediaPlayerSeekForward,
  MediaPlayerTime,
  MediaPlayerVideo,
  MediaPlayerVolume,
} from "~/components/media-player";

const VIDEO_SRC =
  "https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_320x180.mp4";
const AUDIO_SRC =
  "https://upload.wikimedia.org/wikipedia/commons/c/c8/Example.ogg";

export function MediaPlayerSection() {
  return (
    <>
      <Variant title="Video player (focus rings on every control)">
        <MediaPlayer>
          <MediaPlayerVideo>
            <source src={VIDEO_SRC} type="video/mp4" />
          </MediaPlayerVideo>
          <MediaPlayerControls className="flex-col items-start gap-2.5">
            <MediaPlayerControlsOverlay />
            <MediaPlayerSeek />
            <div className="flex w-full items-center gap-2">
              <div className="flex flex-1 items-center gap-2">
                <MediaPlayerPlay />
                <MediaPlayerSeekBackward />
                <MediaPlayerSeekForward />
                <MediaPlayerVolume expandable />
                <MediaPlayerTime />
              </div>
              <div className="flex items-center gap-2">
                <MediaPlayerPlaybackSpeed />
                <MediaPlayerPiP />
                <MediaPlayerFullscreen />
              </div>
            </div>
          </MediaPlayerControls>
        </MediaPlayer>
      </Variant>

      <Variant title="Audio player">
        <MediaPlayer className="h-20">
          <MediaPlayerAudio className="sr-only">
            <source src={AUDIO_SRC} type="audio/ogg" />
          </MediaPlayerAudio>
          <MediaPlayerControls className="flex-col items-start gap-2.5">
            <MediaPlayerSeek withTime />
            <div className="flex w-full items-center justify-center gap-2">
              <MediaPlayerSeekBackward />
              <MediaPlayerPlay />
              <MediaPlayerSeekForward />
              <MediaPlayerVolume />
              <MediaPlayerPlaybackSpeed />
              <MediaPlayerLoop />
            </div>
          </MediaPlayerControls>
        </MediaPlayer>
      </Variant>
    </>
  );
}
