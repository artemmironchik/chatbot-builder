"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  CompareSlider,
  CompareSliderAfter,
  CompareSliderBefore,
  CompareSliderHandle,
} from "~/ui/compare-slider";

const MOUNTAIN_URL =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&h=1080&fit=crop&auto=format&fm=webp&q=80";

export function CompareSliderSection() {
  return (
    <>
      <Variant title="Default">
        <CompareSlider
          className="h-100 overflow-hidden rounded-lg border"
          defaultValue={50}
        >
          <CompareSliderBefore label="Before">
            {/* biome-ignore lint/performance/noImgElement: demo image */}
            {/* biome-ignore lint/correctness/useImageSize: layout-controlled */}
            <img
              alt="Before"
              className="size-full object-cover"
              src={MOUNTAIN_URL}
            />
          </CompareSliderBefore>
          <CompareSliderAfter label="After">
            {/* biome-ignore lint/performance/noImgElement: demo image */}
            {/* biome-ignore lint/correctness/useImageSize: layout-controlled */}
            <img
              alt="After"
              className="size-full object-cover grayscale"
              src={`${MOUNTAIN_URL}&sat=-100`}
            />
          </CompareSliderAfter>
          <CompareSliderHandle />
        </CompareSlider>
      </Variant>
      <Variant title="Vertical">
        <CompareSlider
          className="h-100 w-full overflow-hidden rounded-lg border"
          defaultValue={50}
          orientation="vertical"
        >
          <CompareSliderBefore label="Color">
            {/* biome-ignore lint/performance/noImgElement: demo image */}
            {/* biome-ignore lint/correctness/useImageSize: layout-controlled */}
            <img
              alt="Color"
              className="size-full object-cover"
              src={MOUNTAIN_URL}
            />
          </CompareSliderBefore>
          <CompareSliderAfter label="Grayscale">
            {/* biome-ignore lint/performance/noImgElement: demo image */}
            {/* biome-ignore lint/correctness/useImageSize: layout-controlled */}
            <img
              alt="Grayscale"
              className="size-full object-cover grayscale"
              src={`${MOUNTAIN_URL}&sat=-100`}
            />
          </CompareSliderAfter>
          <CompareSliderHandle />
        </CompareSlider>
      </Variant>
      <Variant title="Hover interaction">
        <CompareSlider
          className="h-75 overflow-hidden rounded-lg border"
          defaultValue={50}
          interaction="hover"
        >
          <CompareSliderBefore className="flex size-full items-center justify-center bg-muted">
            <span className="font-bold text-2xl">Kickflip</span>
          </CompareSliderBefore>
          <CompareSliderAfter className="flex size-full items-center justify-center bg-primary text-primary-foreground">
            <span className="font-bold text-2xl">Heelflip</span>
          </CompareSliderAfter>
          <CompareSliderHandle>
            <div className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <span className="font-bold text-xs">VS</span>
            </div>
          </CompareSliderHandle>
        </CompareSlider>
      </Variant>
    </>
  );
}
