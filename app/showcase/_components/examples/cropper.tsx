"use client";

import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useId, useRef, useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Cropper,
  CropperArea,
  CropperImage,
  type CropperPoint,
  CropperVideo,
} from "~/ui/cropper";
import { Label } from "~/ui/label";
import { Slider } from "~/ui/slider";

function DefaultCropper() {
  const [crop, setCrop] = useState<CropperPoint>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  return (
    <Cropper
      aspectRatio={1}
      className="min-h-72"
      crop={crop}
      onCropChange={setCrop}
      onZoomChange={setZoom}
      zoom={zoom}
    >
      <CropperImage
        alt="Landscape"
        crossOrigin="anonymous"
        src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1920&h=1080&fit=crop&auto=format&fm=webp&q=80"
      />
      <CropperArea />
    </Cropper>
  );
}

function ControlledCropper() {
  const id = useId();
  const [crop, setCrop] = useState<CropperPoint>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const onReset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
  };

  return (
    <div className="relative flex w-full max-w-lg flex-col gap-4">
      <Cropper
        aspectRatio={1}
        className="min-h-65"
        crop={crop}
        onCropChange={setCrop}
        onRotationChange={setRotation}
        onZoomChange={setZoom}
        rotation={rotation}
        zoom={zoom}
      >
        <CropperImage
          alt="Mountain landscape"
          crossOrigin="anonymous"
          src="https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1920&h=1080&fit=crop&auto=format&fm=webp&q=80"
        />
        <CropperArea />
      </Cropper>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex w-full flex-col gap-2.5">
          <Label id={`${id}-zoom-label`}>Zoom: {zoom.toFixed(2)}</Label>
          <Slider
            aria-labelledby={`${id}-zoom-label`}
            max={3}
            min={1}
            onValueChange={(v) => setZoom(Array.isArray(v) ? (v[0] ?? 1) : v)}
            step={0.1}
            value={zoom}
          />
        </div>
        <div className="flex w-full flex-col gap-2.5">
          <Label id={`${id}-rotation-label`}>
            Rotation: {rotation.toFixed(0)}°
          </Label>
          <Slider
            aria-labelledby={`${id}-rotation-label`}
            max={180}
            min={-180}
            onValueChange={(v) =>
              setRotation(Array.isArray(v) ? (v[0] ?? 0) : v)
            }
            step={1}
            value={rotation}
          />
        </div>
      </div>
      <Button
        aria-label="Reset"
        className="absolute top-3 right-2 size-8"
        onClick={onReset}
        size="sm"
        variant="outline"
      >
        <RotateCcwIcon />
      </Button>
    </div>
  );
}

function VideoCropper() {
  const [crop, setCrop] = useState<CropperPoint>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const onPlayToggle = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => undefined);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <Button
        className="w-fit [&_svg]:fill-current"
        onClick={onPlayToggle}
        size="sm"
      >
        {isPlaying ? (
          <>
            <PauseIcon />
            Pause
          </>
        ) : (
          <>
            <PlayIcon />
            Play
          </>
        )}
      </Button>
      <Cropper
        aspectRatio={16 / 9}
        className="h-96"
        crop={crop}
        objectFit="cover"
        onCropChange={setCrop}
        onZoomChange={setZoom}
        withGrid
        zoom={zoom}
      >
        <CropperVideo
          crossOrigin="anonymous"
          ref={videoRef}
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
        />
        <CropperArea />
      </Cropper>
    </div>
  );
}

function CircleCropper() {
  const [crop, setCrop] = useState<CropperPoint>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  return (
    <Cropper
      aspectRatio={1}
      className="min-h-72"
      crop={crop}
      onCropChange={setCrop}
      onZoomChange={setZoom}
      shape="circle"
      withGrid
      zoom={zoom}
    >
      <CropperImage
        alt="Portrait"
        crossOrigin="anonymous"
        src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920&h=1080&fit=crop&auto=format&fm=webp&q=80"
      />
      <CropperArea />
    </Cropper>
  );
}

export function CropperSection() {
  return (
    <>
      <Variant title="Default">
        <DefaultCropper />
      </Variant>
      <Variant title="Controlled (zoom + rotation)">
        <ControlledCropper />
      </Variant>
      <Variant title="Video">
        <VideoCropper />
      </Variant>
      <Variant title="Circle">
        <CircleCropper />
      </Variant>
    </>
  );
}
