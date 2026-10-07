"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, createContext, useContext, useId } from "react";

import {
  DEFAULT_PROGRESS_MAX,
  getDefaultValueText,
  getInvalidMaxError,
  getInvalidValueError,
  isValidMaxNumber,
  isValidNumber,
  isValidValueNumber,
} from "~/ui/lib/progress-validation";

import { cn } from "~/lib/cn";

import logger from "~/utils/logger";

const CIRCULAR_PROGRESS_NAME = "CircularProgress";
const INDICATOR_NAME = "CircularProgressIndicator";
const TRACK_NAME = "CircularProgressTrack";
const RANGE_NAME = "CircularProgressRange";
const VALUE_TEXT_NAME = "CircularProgressValueText";

type ProgressState = "indeterminate" | "complete" | "loading";

function getProgressState(
  value: number | undefined | null,
  maxValue: number
): ProgressState {
  return value == null
    ? "indeterminate"
    : value === maxValue
      ? "complete"
      : "loading";
}

interface CircularProgressContextValue {
  center: number;
  circumference: number;
  max: number;
  min: number;
  percentage: number | null;
  radius: number;
  size: number;
  state: ProgressState;
  thickness: number;
  value: number | null;
  valueText: string | undefined;
  valueTextId?: string;
}

const CircularProgressContext =
  createContext<CircularProgressContextValue | null>(null);

function useCircularProgressContext(consumerName: string) {
  const context = useContext(CircularProgressContext);
  if (!context) {
    throw new Error(
      `\`${consumerName}\` must be used within \`${CIRCULAR_PROGRESS_NAME}\``
    );
  }
  return context;
}
export interface CircularProgressProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  getValueText?: (value: number, min: number, max: number) => string;
  label?: string;
  max?: number;
  min?: number;
  size?: number;
  thickness?: number;
  value?: number | null | undefined;
}
export function CircularProgress(props: CircularProgressProps) {
  const {
    value: valueProp = null,
    getValueText = getDefaultValueText,
    min: minProp = 0,
    max: maxProp,
    size = 48,
    thickness = 4,
    label,
    render,
    className,
    children,
    ...rootProps
  } = props;

  if ((maxProp || maxProp === 0) && !isValidMaxNumber(maxProp)) {
    if (process.env.NODE_ENV !== "production") {
      logger.error(getInvalidMaxError(`${maxProp}`, CIRCULAR_PROGRESS_NAME));
    }
  }

  const rawMax = isValidMaxNumber(maxProp) ? maxProp : DEFAULT_PROGRESS_MAX;
  const min = isValidNumber(minProp) ? minProp : 0;
  const max = rawMax <= min ? min + 1 : rawMax;

  if (process.env.NODE_ENV !== "production" && thickness >= size) {
    logger.warn(
      `CircularProgress: thickness (${thickness}) should be less than size (${size}) for proper rendering.`
    );
  }

  if (valueProp !== null && !isValidValueNumber(valueProp, min, max)) {
    if (process.env.NODE_ENV !== "production") {
      logger.error(
        getInvalidValueError(`${valueProp}`, CIRCULAR_PROGRESS_NAME)
      );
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
  const state = getProgressState(value, max);
  const radius = Math.max(0, (size - thickness) / 2);
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  const percentage = isValidNumber(value)
    ? max === min
      ? 1
      : (value - min) / (max - min)
    : null;

  const labelId = useId();
  const valueTextId = useId();

  const contextValue: CircularProgressContextValue = {
    center,
    circumference,
    max,
    min,
    percentage,
    radius,
    size,
    state,
    thickness,
    value,
    valueText,
    valueTextId,
  };

  return (
    <CircularProgressContext.Provider value={contextValue}>
      {useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(
          {
            "aria-describedby": valueText ? valueTextId : undefined,
            "aria-labelledby": label ? labelId : undefined,
            "aria-valuemax": max,
            "aria-valuemin": min,
            "aria-valuenow": isValidNumber(value) ? value : undefined,
            "aria-valuetext": valueText,
            children: (
              <>
                {children}
                {label && <div id={labelId}>{label}</div>}
              </>
            ),
            className: cn(
              "relative inline-flex w-fit items-center justify-center",
              className
            ),
            role: "progressbar",
          },
          rootProps
        ),
        render,
        state: {
          max,
          min,
          percentage,
          slot: "circular-progress",
          state,
          value: value ?? undefined,
        },
      })}
    </CircularProgressContext.Provider>
  );
}
export function CircularProgressIndicator(props: ComponentProps<"svg">) {
  const { className, ...indicatorProps } = props;

  const context = useCircularProgressContext(INDICATOR_NAME);

  return (
    <svg
      aria-hidden="true"
      data-max={context.max}
      data-min={context.min}
      data-percentage={context.percentage}
      data-state={context.state}
      data-value={context.value ?? undefined}
      focusable="false"
      height={context.size}
      viewBox={`0 0 ${context.size} ${context.size}`}
      width={context.size}
      {...indicatorProps}
      className={cn("-rotate-90 transform", className)}
    />
  );
}

export function CircularProgressTrack(props: ComponentProps<"circle">) {
  const { className, ...trackProps } = props;

  const context = useCircularProgressContext(TRACK_NAME);

  return (
    <circle
      cx={context.center}
      cy={context.center}
      data-state={context.state}
      fill="none"
      r={context.radius}
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={context.thickness}
      vectorEffect="non-scaling-stroke"
      {...trackProps}
      className={cn("text-field-track", className)}
    />
  );
}
export function CircularProgressRange(props: ComponentProps<"circle">) {
  const { className, ...rangeProps } = props;

  const context = useCircularProgressContext(RANGE_NAME);

  const strokeDasharray = context.circumference;
  const strokeDashoffset =
    context.state === "indeterminate"
      ? context.circumference * 0.75
      : context.percentage === null
        ? context.circumference
        : context.circumference - context.percentage * context.circumference;

  return (
    <circle
      cx={context.center}
      cy={context.center}
      data-max={context.max}
      data-min={context.min}
      data-state={context.state}
      data-value={context.value ?? undefined}
      fill="none"
      r={context.radius}
      stroke="currentColor"
      strokeDasharray={strokeDasharray}
      strokeDashoffset={strokeDashoffset}
      strokeLinecap="round"
      strokeWidth={context.thickness}
      vectorEffect="non-scaling-stroke"
      {...rangeProps}
      className={cn(
        "origin-center text-field-range transition-[stroke-dashoffset] duration-300 ease-in-out",
        context.state === "indeterminate" &&
          "motion-reduce:animate-none motion-safe:[animation:var(--animate-spin-around)]",
        className
      )}
    />
  );
}

interface CircularProgressValueTextProps
  extends ComponentProps<"span">,
    useRender.ComponentProps<"span"> {}
export function CircularProgressValueText(
  props: CircularProgressValueTextProps
) {
  const { render, className, children, ...valueTextProps } = props;

  const context = useCircularProgressContext(VALUE_TEXT_NAME);

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        children: children ?? context.valueText,
        className: cn(
          "absolute inset-0 flex items-center justify-center font-medium text-sm",
          className
        ),
        id: context.valueTextId,
      },
      valueTextProps
    ),
    render,
    state: {
      slot: "circular-progress-value-text",
      state: context.state,
    },
  });
}
export function CircularProgressCombined(props: CircularProgressProps) {
  return (
    <CircularProgress {...props}>
      <CircularProgressIndicator>
        <CircularProgressTrack />
        <CircularProgressRange />
      </CircularProgressIndicator>
      <CircularProgressValueText />
    </CircularProgress>
  );
}
