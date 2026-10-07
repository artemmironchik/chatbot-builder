"use client";

import {
  CheckIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SunIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Swap, SwapOff, SwapOn } from "~/ui/swap";

export function SwapSection() {
  return (
    <>
      <Variant title="Default">
        <div className="flex gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-muted-foreground text-xs">Sun / Moon</span>
            <Swap className="size-12 rounded-lg border bg-muted/50 hover:bg-muted">
              <SwapOn>
                <SunIcon className="size-6" />
              </SwapOn>
              <SwapOff>
                <MoonIcon className="size-6" />
              </SwapOff>
            </Swap>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-muted-foreground text-xs">Play / Pause</span>
            <Swap className="size-12 rounded-lg border bg-muted/50 hover:bg-muted">
              <SwapOn>
                <PlayIcon className="size-6" />
              </SwapOn>
              <SwapOff>
                <PauseIcon className="size-6" />
              </SwapOff>
            </Swap>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-muted-foreground text-xs">Hover to swap</span>
            <Swap
              activationMode="hover"
              className="size-12 rounded-lg border bg-muted/50"
            >
              <SwapOn>
                <Volume2Icon className="size-6" />
              </SwapOn>
              <SwapOff>
                <VolumeXIcon className="size-6" />
              </SwapOff>
            </Swap>
          </div>
        </div>
      </Variant>
      <Variant title="Animations">
        <div className="grid grid-cols-4 gap-6">
          <div className="flex flex-col items-center gap-3">
            <Swap
              animation="fade"
              className="size-12 rounded-lg border bg-muted/50"
            >
              <SwapOn>
                <CheckIcon className="size-5" />
              </SwapOn>
              <SwapOff>
                <XIcon className="size-5" />
              </SwapOff>
            </Swap>
            <span className="text-muted-foreground text-xs">Fade</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Swap
              animation="rotate"
              className="size-12 rounded-lg border bg-muted/50"
            >
              <SwapOn>
                <SunIcon className="size-5" />
              </SwapOn>
              <SwapOff>
                <MoonIcon className="size-5" />
              </SwapOff>
            </Swap>
            <span className="text-muted-foreground text-xs">Rotate</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Swap
              animation="flip"
              className="size-12 rounded-lg border bg-muted/50"
            >
              <SwapOn>
                <PlayIcon className="size-5" />
              </SwapOn>
              <SwapOff>
                <PauseIcon className="size-5" />
              </SwapOff>
            </Swap>
            <span className="text-muted-foreground text-xs">Flip</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Swap
              animation="scale"
              className="size-12 rounded-lg border bg-muted/50"
            >
              <SwapOn>
                <Volume2Icon className="size-5" />
              </SwapOn>
              <SwapOff>
                <VolumeXIcon className="size-5" />
              </SwapOff>
            </Swap>
            <span className="text-muted-foreground text-xs">Scale</span>
          </div>
        </div>
      </Variant>
    </>
  );
}
