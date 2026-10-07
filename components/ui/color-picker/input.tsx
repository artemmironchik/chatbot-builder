"use client";

import type { ChangeEvent, ComponentProps, CSSProperties } from "react";

import {
  type ColorValue,
  type HSVColorValue,
  hslToRgb,
  hsvToRgb,
  parseColorString,
  rgbToHex,
  rgbToHsl,
} from "~/ui/color-picker/utils";
import { Input } from "~/ui/input";
import type { FieldSize } from "~/ui/lib/ui-types";
import { SegmentedInput, SegmentedInputItem } from "~/ui/segmented-input";

import { cn } from "~/lib/cn";

import type { ColorPickerContextValue } from "./store";

type InputElement = HTMLInputElement;

interface ColorPickerInputBaseProps
  extends Omit<ComponentProps<typeof Input>, "value" | "onChange" | "color"> {
  withoutAlpha?: boolean;
}

const inputItemClass =
  "[-moz-appearance:textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none";

export interface FormatInputProps
  extends Omit<
    ColorPickerInputBaseProps,
    "size" | "nativeInput" | "unstyled" | "render" | "className" | "style"
  > {
  className?: string;
  color: ColorValue;
  context: ColorPickerContextValue;
  onColorChange: (color: ColorValue) => void;
  size?: FieldSize;
  style?: CSSProperties;
}

export function HexInput(props: FormatInputProps) {
  const {
    color,
    onColorChange,
    context,
    withoutAlpha,
    className,
    size,
    ...inputProps
  } = props;

  const hexValue = rgbToHex(color);
  const alphaValue = Math.round((color?.a ?? 1) * 100);

  const onHexChange = (event: ChangeEvent<InputElement>) => {
    const value = event.target.value;
    const parsedColor = parseColorString(value);
    if (parsedColor) {
      onColorChange({ ...parsedColor, a: color?.a ?? 1 });
    }
  };

  const onAlphaChange = (event: ChangeEvent<InputElement>) => {
    const value = Number.parseInt(event.target.value, 10);
    if (!Number.isNaN(value) && value >= 0 && value <= 100) {
      onColorChange({ ...color, a: value / 100 });
    }
  };

  if (withoutAlpha) {
    return (
      <Input
        aria-label="Hex color value"
        {...inputProps}
        className={cn(inputItemClass, "font-mono", className)}
        disabled={context.disabled}
        onChange={onHexChange}
        placeholder="#000000"
        size={size}
        value={hexValue}
      />
    );
  }

  return (
    <SegmentedInput
      className={cn(className)}
      disabled={context.disabled}
      size={size}
    >
      <SegmentedInputItem
        aria-label="Hex color value"
        {...inputProps}
        className={cn(inputItemClass, "flex-1 font-mono")}
        onChange={onHexChange}
        placeholder="#000000"
        value={hexValue}
      />
      <SegmentedInputItem
        aria-label="Alpha transparency percentage"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="100"
        min="0"
        onChange={onAlphaChange}
        pattern="[0-9]*"
        placeholder="100"
        value={alphaValue}
      />
    </SegmentedInput>
  );
}

export function RgbInput(props: FormatInputProps) {
  const {
    color,
    onColorChange,
    context,
    withoutAlpha,
    className,
    size,
    ...inputProps
  } = props;

  const rValue = Math.round(color?.r ?? 0);
  const gValue = Math.round(color?.g ?? 0);
  const bValue = Math.round(color?.b ?? 0);
  const alphaValue = Math.round((color?.a ?? 1) * 100);

  const onChannelChange =
    (channel: "r" | "g" | "b" | "a", max: number, isAlpha = false) =>
    (event: ChangeEvent<InputElement>) => {
      const value = Number.parseInt(event.target.value, 10);
      if (!Number.isNaN(value) && value >= 0 && value <= max) {
        const newValue = isAlpha ? value / 100 : value;
        onColorChange({ ...color, [channel]: newValue });
      }
    };

  return (
    <SegmentedInput
      className={cn(className)}
      disabled={context.disabled}
      size={size}
    >
      <SegmentedInputItem
        aria-label="Red color component (0-255)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="255"
        min="0"
        onChange={onChannelChange("r", 255)}
        pattern="[0-9]*"
        placeholder="0"
        value={rValue}
      />
      <SegmentedInputItem
        aria-label="Green color component (0-255)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="255"
        min="0"
        onChange={onChannelChange("g", 255)}
        pattern="[0-9]*"
        placeholder="0"
        value={gValue}
      />
      <SegmentedInputItem
        aria-label="Blue color component (0-255)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="255"
        min="0"
        onChange={onChannelChange("b", 255)}
        pattern="[0-9]*"
        placeholder="0"
        value={bValue}
      />
      {!withoutAlpha && (
        <SegmentedInputItem
          aria-label="Alpha transparency percentage"
          {...inputProps}
          className={cn(inputItemClass, "w-14")}
          inputMode="numeric"
          max="100"
          min="0"
          onChange={onChannelChange("a", 100, true)}
          pattern="[0-9]*"
          placeholder="100"
          value={alphaValue}
        />
      )}
    </SegmentedInput>
  );
}

export function HslInput(props: FormatInputProps) {
  const {
    color,
    onColorChange,
    context,
    withoutAlpha,
    className,
    size,
    ...inputProps
  } = props;

  const hsl = rgbToHsl(color);
  const alphaValue = Math.round((color?.a ?? 1) * 100);

  const onHslChannelChange =
    (channel: "h" | "s" | "l", max: number) =>
    (event: ChangeEvent<InputElement>) => {
      const value = Number.parseInt(event.target.value, 10);
      if (!Number.isNaN(value) && value >= 0 && value <= max) {
        const newHsl = { ...hsl, [channel]: value };
        const newColor = hslToRgb(newHsl, color?.a ?? 1);
        onColorChange(newColor);
      }
    };

  const onAlphaChange = (event: ChangeEvent<InputElement>) => {
    const value = Number.parseInt(event.target.value, 10);
    if (!Number.isNaN(value) && value >= 0 && value <= 100) {
      onColorChange({ ...color, a: value / 100 });
    }
  };

  return (
    <SegmentedInput
      className={cn(className)}
      disabled={context.disabled}
      size={size}
    >
      <SegmentedInputItem
        aria-label="Hue degree (0-360)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="360"
        min="0"
        onChange={onHslChannelChange("h", 360)}
        pattern="[0-9]*"
        placeholder="0"
        value={hsl.h}
      />
      <SegmentedInputItem
        aria-label="Saturation percentage (0-100)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="100"
        min="0"
        onChange={onHslChannelChange("s", 100)}
        pattern="[0-9]*"
        placeholder="0"
        value={hsl.s}
      />
      <SegmentedInputItem
        aria-label="Lightness percentage (0-100)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="100"
        min="0"
        onChange={onHslChannelChange("l", 100)}
        pattern="[0-9]*"
        placeholder="0"
        value={hsl.l}
      />
      {!withoutAlpha && (
        <SegmentedInputItem
          aria-label="Alpha transparency percentage"
          {...inputProps}
          className={cn(inputItemClass, "w-14")}
          inputMode="numeric"
          max="100"
          min="0"
          onChange={onAlphaChange}
          pattern="[0-9]*"
          placeholder="100"
          value={alphaValue}
        />
      )}
    </SegmentedInput>
  );
}

export interface HsbInputProps extends Omit<FormatInputProps, "color"> {
  hsv: HSVColorValue;
}

export function HsbInput(props: HsbInputProps) {
  const {
    hsv,
    onColorChange,
    context,
    withoutAlpha,
    className,
    size,
    ...inputProps
  } = props;

  const alphaValue = Math.round((hsv?.a ?? 1) * 100);

  const onHsvChannelChange =
    (channel: "h" | "s" | "v", max: number) =>
    (event: ChangeEvent<InputElement>) => {
      const value = Number.parseInt(event.target.value, 10);
      if (!Number.isNaN(value) && value >= 0 && value <= max) {
        const newHsv = { ...hsv, [channel]: value };
        const newColor = hsvToRgb(newHsv);
        onColorChange(newColor);
      }
    };

  const onAlphaChange = (event: ChangeEvent<InputElement>) => {
    const value = Number.parseInt(event.target.value, 10);
    if (!Number.isNaN(value) && value >= 0 && value <= 100) {
      const currentColor = hsvToRgb(hsv);
      onColorChange({ ...currentColor, a: value / 100 });
    }
  };

  return (
    <SegmentedInput
      className={cn(className)}
      disabled={context.disabled}
      size={size}
    >
      <SegmentedInputItem
        aria-label="Hue degree (0-360)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="360"
        min="0"
        onChange={onHsvChannelChange("h", 360)}
        pattern="[0-9]*"
        placeholder="0"
        value={hsv?.h ?? 0}
      />
      <SegmentedInputItem
        aria-label="Saturation percentage (0-100)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="100"
        min="0"
        onChange={onHsvChannelChange("s", 100)}
        pattern="[0-9]*"
        placeholder="0"
        value={hsv?.s ?? 0}
      />
      <SegmentedInputItem
        aria-label="Brightness percentage (0-100)"
        {...inputProps}
        className={cn(inputItemClass, "w-14")}
        inputMode="numeric"
        max="100"
        min="0"
        onChange={onHsvChannelChange("v", 100)}
        pattern="[0-9]*"
        placeholder="0"
        value={hsv?.v ?? 0}
      />
      {!withoutAlpha && (
        <SegmentedInputItem
          aria-label="Alpha transparency percentage"
          {...inputProps}
          className={cn(inputItemClass, "w-14")}
          inputMode="numeric"
          max="100"
          min="0"
          onChange={onAlphaChange}
          pattern="[0-9]*"
          placeholder="100"
          value={alphaValue}
        />
      )}
    </SegmentedInput>
  );
}
