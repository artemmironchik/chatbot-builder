"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  ColorPicker,
  ColorPickerAlphaSlider,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerFormatSelect,
  ColorPickerHueSlider,
  ColorPickerInput,
  ColorPickerSwatch,
  ColorPickerTrigger,
} from "~/ui/color-picker";

export function ColorPickerSection() {
  return (
    <>
      <Variant title="Default">
        <ColorPicker defaultFormat="hex" defaultValue="#3b82f6">
          <ColorPickerTrigger render={<ColorPickerSwatch />} />
          <ColorPickerContent>
            <ColorPickerArea />
            <div className="flex items-center gap-2">
              <ColorPickerEyeDropper />
              <div className="flex flex-1 flex-col gap-2">
                <ColorPickerHueSlider />
                <ColorPickerAlphaSlider />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ColorPickerFormatSelect />
              <ColorPickerInput />
            </div>
          </ColorPickerContent>
        </ColorPicker>
      </Variant>
      <Variant title="Inline">
        <InlineDemo />
      </Variant>
      <Variant title="Disabled">
        <ColorPicker defaultValue="#ef4444" disabled>
          <ColorPickerTrigger render={<ColorPickerSwatch />} />
          <ColorPickerContent>
            <ColorPickerArea />
            <div className="flex items-center gap-2">
              <div className="flex flex-1 flex-col gap-2">
                <ColorPickerHueSlider />
                <ColorPickerAlphaSlider />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ColorPickerFormatSelect />
              <ColorPickerInput />
            </div>
          </ColorPickerContent>
        </ColorPicker>
      </Variant>
    </>
  );
}

function InlineDemo() {
  const [color, setColor] = useState("#f59e0b");

  return (
    <ColorPicker
      defaultFormat="hex"
      inline
      onValueChange={setColor}
      value={color}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <ColorPickerSwatch className="size-8" />
          <span className="font-medium text-sm">Selected: {color}</span>
        </div>
        <div className="flex flex-col gap-4 rounded-lg border p-4">
          <ColorPickerArea />
          <div className="flex items-center gap-2">
            <ColorPickerEyeDropper />
            <div className="flex flex-1 flex-col gap-2">
              <ColorPickerHueSlider />
              <ColorPickerAlphaSlider />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ColorPickerFormatSelect />
            <ColorPickerInput />
          </div>
        </div>
      </div>
    </ColorPicker>
  );
}
