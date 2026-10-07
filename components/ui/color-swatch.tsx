"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, CSSProperties } from "react";

import { getHasAlpha, isCssColor } from "~/ui/color-picker/utils";

import { cn } from "~/lib/cn";

const colorSwatchVariants = cva(
  "data-disabled:disabled-state box-border rounded-sm border bg-clip-padding shadow-sm",
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        default: "size-8",
        lg: "size-12",
        sm: "size-6",
      },
    },
  }
);

interface ColorSwatchProps
  extends Omit<ComponentProps<"div">, "children">,
    VariantProps<typeof colorSwatchVariants>,
    useRender.ComponentProps<"div"> {
  color?: string;
  disabled?: boolean;
  withoutTransparency?: boolean;
}

export function ColorSwatch({
  color,
  size = "default",
  disabled = false,
  withoutTransparency = false,
  className,
  style,
  render,
  ...props
}: ColorSwatchProps) {
  const colorValue = color?.trim();

  let backgroundStyle: CSSProperties;
  if (!colorValue) {
    backgroundStyle = {
      background:
        "linear-gradient(to bottom right, transparent calc(50% - 1px), hsl(var(--destructive)) calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)) no-repeat",
    };
  } else if (!isCssColor(colorValue)) {
    backgroundStyle = { backgroundColor: "transparent" };
  } else if (!withoutTransparency && getHasAlpha(colorValue)) {
    backgroundStyle = {
      background: `linear-gradient(${colorValue}, ${colorValue}), repeating-conic-gradient(#ccc 0% 25%, #fff 0% 50%) 0% 50% / 10px 10px`,
    };
  } else {
    backgroundStyle = { backgroundColor: colorValue };
  }

  const ariaLabel = colorValue
    ? `Color swatch: ${colorValue}`
    : "No color selected";

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-disabled": disabled || undefined,
        "aria-label": ariaLabel,
        className: cn(colorSwatchVariants({ size }), className),
        role: "img",
        style: {
          ...backgroundStyle,
          forcedColorAdjust: "none",
          ...style,
        },
      },
      props
    ),
    render,
    state: {
      slot: "color-swatch",
      ...(disabled && { disabled: "" }),
    },
  });
}
