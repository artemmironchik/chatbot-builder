"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, createContext, useContext, useId } from "react";

import { describeArc, getNormalizedAngle } from "~/ui/lib/geometry-utils";
import {
  DEFAULT_PROGRESS_MAX,
  getInvalidMaxError,
  getInvalidValueError,
  isValidMaxNumber,
  isValidNumber,
  isValidValueNumber,
} from "~/ui/lib/progress-validation";

import { cn } from "~/lib/cn";

import logger from "~/utils/logger";

const GAUGE_NAME = "Gauge";
const INDICATOR_NAME = "GaugeIndicator";
const TRACK_NAME = "GaugeTrack";
const RANGE_NAME = "GaugeRange";
const VALUE_TEXT_NAME = "GaugeValueText";
const LABEL_NAME = "GaugeLabel";

const DEFAULT_START_ANGLE = 0;
const DEFAULT_END_ANGLE = 360;

type GaugeState = "indeterminate" | "complete" | "loading";

interface DivProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

interface PathProps extends ComponentProps<"path"> {}

function getGaugeState(
  value: number | undefined | null,
  maxValue: number
): GaugeState {
  return value == null
    ? "indeterminate"
    : value === maxValue
      ? "complete"
      : "loading";
}

// Gauge default value text omits `%` suffix; differs from `~/ui/lib/progress-validation`'s `getDefaultValueText`.
function getDefaultGaugeValueText(
  value: number,
  min: number,
  max: number
): string {
  const percentage = max === min ? 100 : ((value - min) / (max - min)) * 100;
  return Math.round(percentage).toString();
}

interface GaugeContextValue {
  arcCenterY: number;
  arcLength: number;
  center: number;
  endAngle: number;
  labelId?: string;
  max: number;
  min: number;
  percentage: number | null;
  radius: number;
  size: number;
  startAngle: number;
  state: GaugeState;
  thickness: number;
  value: number | null;
  valueText: string | undefined;
  valueTextId?: string;
}

const GaugeContext = createContext<GaugeContextValue | null>(null);

function useGaugeContext(consumerName: string) {
  const context = useContext(GaugeContext);
  if (!context) {
    throw new Error(
      `\`${consumerName}\` must be used within \`${GAUGE_NAME}\``
    );
  }
  return context;
}
export interface GaugeProps extends DivProps {
  endAngle?: number;
  getValueText?: (value: number, min: number, max: number) => string;
  max?: number;
  min?: number;
  size?: number;
  startAngle?: number;
  thickness?: number;
  value?: number | null | undefined;
}
export function Gauge(props: GaugeProps) {
  const {
    value: valueProp = null,
    getValueText = getDefaultGaugeValueText,
    min: minProp = 0,
    max: maxProp,
    size = 120,
    thickness = 8,
    startAngle = DEFAULT_START_ANGLE,
    endAngle = DEFAULT_END_ANGLE,
    render,
    className,
    children,
    ...rootProps
  } = props;

  if ((maxProp || maxProp === 0) && !isValidMaxNumber(maxProp)) {
    if (process.env.NODE_ENV !== "production") {
      logger.error(getInvalidMaxError(`${maxProp}`, GAUGE_NAME));
    }
  }

  const rawMax = isValidMaxNumber(maxProp) ? maxProp : DEFAULT_PROGRESS_MAX;
  const min = isValidNumber(minProp) ? minProp : 0;
  const max = rawMax <= min ? min + 1 : rawMax;

  if (process.env.NODE_ENV !== "production" && thickness >= size) {
    logger.warn(
      `Gauge: thickness (${thickness}) should be less than size (${size}) for proper rendering.`
    );
  }

  if (valueProp !== null && !isValidValueNumber(valueProp, min, max)) {
    if (process.env.NODE_ENV !== "production") {
      logger.error(getInvalidValueError(`${valueProp}`, GAUGE_NAME));
    }
  }

  const value = isValidValueNumber(valueProp, min, max)
    ? valueProp
    : isValidNumber(valueProp) && valueProp > max
      ? max
      : isValidNumber(valueProp) && valueProp < min
        ? min
        : null;

  const valueText = isValidNumber(value)
    ? getValueText(value, min, max)
    : undefined;
  const state = getGaugeState(value, max);
  const radius = Math.max(0, (size - thickness) / 2);
  const center = size / 2;

  const angleDiff = Math.abs(endAngle - startAngle);
  const arcLength = (Math.min(angleDiff, 360) / 360) * (2 * Math.PI * radius);

  const percentage = isValidNumber(value)
    ? max === min
      ? 1
      : (value - min) / (max - min)
    : null;

  // Calculate the visual center Y of the arc for text positioning
  // For full circles, use geometric center. For partial arcs, calculate based on bounding box
  const angleDiffDeg = Math.abs(endAngle - startAngle);
  const isFullCircle = angleDiffDeg >= 360;

  let arcCenterY = center;
  if (!isFullCircle) {
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const startY = center - radius * Math.cos(startRad);
    const endY = center - radius * Math.cos(endRad);

    let minY = Math.min(startY, endY);
    let maxY = Math.max(startY, endY);

    const normStart = getNormalizedAngle(startAngle);
    const normEnd = getNormalizedAngle(endAngle);

    const includesTop =
      normStart > normEnd
        ? normStart <= 270 || normEnd >= 270
        : normStart <= 270 && normEnd >= 270;
    const includesBottom =
      normStart > normEnd
        ? normStart <= 90 || normEnd >= 90
        : normStart <= 90 && normEnd >= 90;

    if (includesTop) minY = Math.min(minY, center - radius);
    if (includesBottom) maxY = Math.max(maxY, center + radius);

    arcCenterY = (minY + maxY) / 2;
  }

  const labelId = useId();
  const valueTextId = useId();

  const contextValue: GaugeContextValue = {
    arcCenterY,
    arcLength,
    center,
    endAngle,
    labelId,
    max,
    min,
    percentage,
    radius,
    size,
    startAngle,
    state,
    thickness,
    value,
    valueText,
    valueTextId,
  };

  return (
    <GaugeContext.Provider value={contextValue}>
      {useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(
          {
            "aria-describedby": valueText ? valueTextId : undefined,
            "aria-labelledby": labelId,
            "aria-valuemax": max,
            "aria-valuemin": min,
            "aria-valuenow": isValidNumber(value) ? value : undefined,
            "aria-valuetext": valueText,
            children,
            className: cn(
              "relative inline-flex w-fit flex-col items-center justify-center",
              className
            ),
            role: "meter",
          },
          rootProps
        ),
        render,
        state: {
          max,
          min,
          percentage,
          slot: "gauge",
          state,
          value: value ?? undefined,
        },
      })}
    </GaugeContext.Provider>
  );
}
export function GaugeIndicator(props: ComponentProps<"svg">) {
  const { className, ...indicatorProps } = props;

  const { size, state, value, max, min, percentage } =
    useGaugeContext(INDICATOR_NAME);

  return (
    <svg
      aria-hidden="true"
      data-max={max}
      data-min={min}
      data-percentage={percentage}
      data-state={state}
      data-value={value ?? undefined}
      focusable="false"
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      {...indicatorProps}
      className={cn("transform", className)}
    />
  );
}
export function GaugeTrack(props: PathProps) {
  const { className, ...trackProps } = props;

  const { center, radius, startAngle, endAngle, thickness, state } =
    useGaugeContext(TRACK_NAME);

  const pathData = describeArc(center, center, radius, startAngle, endAngle);

  return (
    <path
      d={pathData}
      data-state={state}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={thickness}
      vectorEffect="non-scaling-stroke"
      {...trackProps}
      className={cn("text-field-track", className)}
    />
  );
}
export function GaugeRange(props: PathProps) {
  const { className, ...rangeProps } = props;

  const {
    center,
    radius,
    startAngle,
    endAngle,
    value,
    max,
    min,
    state,
    thickness,
    arcLength,
    percentage,
  } = useGaugeContext(RANGE_NAME);

  const pathData = describeArc(center, center, radius, startAngle, endAngle);

  const strokeDasharray = arcLength;
  const strokeDashoffset =
    state === "indeterminate"
      ? 0
      : percentage === null
        ? arcLength
        : arcLength - percentage * arcLength;

  return (
    <path
      d={pathData}
      data-max={max}
      data-min={min}
      data-state={state}
      data-value={value ?? undefined}
      fill="none"
      stroke="currentColor"
      strokeDasharray={strokeDasharray}
      strokeDashoffset={strokeDashoffset}
      strokeLinecap="round"
      strokeWidth={thickness}
      vectorEffect="non-scaling-stroke"
      {...rangeProps}
      className={cn(
        "text-field-range transition-[stroke-dashoffset] duration-700 ease-out",
        className
      )}
    />
  );
}
export function GaugeValueText(props: DivProps) {
  const { render, className, children, style, ...valueTextProps } = props;

  const { valueTextId, state, arcCenterY, valueText } =
    useGaugeContext(VALUE_TEXT_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: children ?? valueText,
        className: cn(
          "absolute right-0 left-0 flex -translate-y-1/2 items-center justify-center font-semibold text-2xl",
          className
        ),
        id: valueTextId,
        style: {
          top: `${arcCenterY}px`,
          ...style,
        },
      },
      valueTextProps
    ),
    render,
    state: {
      slot: "gauge-value-text",
      state,
    },
  });
}
export function GaugeLabel(props: DivProps) {
  const { render, className, ...labelProps } = props;

  const { labelId, state } = useGaugeContext(LABEL_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "mt-2 font-medium text-muted-foreground text-sm",
          className
        ),
        id: labelId,
      },
      labelProps
    ),
    render,
    state: {
      slot: "gauge-label",
      state,
    },
  });
}
export function GaugeCombined(props: GaugeProps) {
  return (
    <Gauge {...props}>
      <GaugeIndicator>
        <GaugeTrack />
        <GaugeRange />
      </GaugeIndicator>
      <GaugeValueText />
    </Gauge>
  );
}
