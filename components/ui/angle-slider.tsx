"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type ComponentRef,
  type CSSProperties,
  createContext,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "AngleSlider";
const THUMB_NAME = "AngleSliderThumb";

const PAGE_KEYS = ["PageUp", "PageDown"];
const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

type RootElement = ComponentRef<typeof AngleSlider>;
type ThumbElement = ComponentRef<typeof AngleSliderThumb>;

function clamp(value: number, [min, max]: [number, number]) {
  return Math.min(max, Math.max(min, value));
}

function getNextSortedValues(
  prevValues: number[],
  nextValue: number,
  atIndex: number
) {
  const nextValues = [...prevValues];
  nextValues[atIndex] = nextValue;
  return nextValues.sort((a, b) => a - b);
}

function getStepsBetweenValues(values: number[]) {
  return values.slice(0, -1).map((value, index) => {
    const nextValue = values[index + 1];
    return nextValue === undefined ? 0 : nextValue - value;
  });
}

function hasMinStepsBetweenValues(
  values: number[],
  minStepsBetweenValues: number
) {
  if (minStepsBetweenValues > 0) {
    const stepsBetweenValues = getStepsBetweenValues(values);
    const actualMinStepsBetweenValues =
      stepsBetweenValues.length > 0 ? Math.min(...stepsBetweenValues) : 0;
    return actualMinStepsBetweenValues >= minStepsBetweenValues;
  }
  return true;
}

function getDecimalCount(value: number) {
  return (String(value).split(".")[1] ?? "").length;
}

function roundValue(value: number, decimalCount: number) {
  const rounder = 10 ** decimalCount;
  return Math.round(value * rounder) / rounder;
}

function getClosestValueIndex(values: number[], nextValue: number) {
  if (values.length === 1) return 0;
  const distances = values.map((value) => Math.abs(value - nextValue));
  const closestDistance = Math.min(...distances);
  return distances.indexOf(closestDistance);
}

interface ThumbData {
  element: ThumbElement;
  id: string;
  index: number;
  value: number;
}

interface StoreState {
  disabled: boolean;
  endAngle: number;
  inverted: boolean;
  max: number;
  min: number;
  minStepsBetweenThumbs: number;
  size: number;
  startAngle: number;
  step: number;
  thickness: number;
  thumbs: Map<number, ThumbData>;
  valueIndexToChange: number;
  values: number[];
}

interface Store {
  addThumb: (index: number, thumbData: ThumbData) => void;
  getAngleFromValue: (value: number) => number;
  getPositionFromAngle: (angle: number) => { x: number; y: number };
  getState: () => StoreState;
  getValueFromPointer: (
    clientX: number,
    clientY: number,
    rect: DOMRect
  ) => number;
  notify: () => void;
  removeThumb: (index: number) => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
  updateValue: (
    value: number,
    atIndex: number,
    options?: { commit?: boolean }
  ) => void;
}

const StoreContext = createContext<Store | null>(null);

function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export function useStore<T>(selector: (state: StoreState) => T): T {
  const store = useStoreContext("useStore");

  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState())
  );
}

interface SliderContextValue {
  form?: string;
  name?: string;
}

const SliderContext = createContext<SliderContextValue | null>(null);

function useSliderContext(consumerName: string) {
  const context = useContext(SliderContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}
export interface AngleSliderProps
  extends Omit<
    ComponentProps<"div"> & useRender.ComponentProps<"div">,
    "defaultValue"
  > {
  defaultValue?: number[];
  disabled?: boolean;
  endAngle?: number;
  form?: string;
  inverted?: boolean;
  max?: number;
  min?: number;
  minStepsBetweenThumbs?: number;
  name?: string;
  onValueChange?: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  size?: number;
  startAngle?: number;
  step?: number;
  thickness?: number;
  value?: number[];
}

export function AngleSlider(props: AngleSliderProps) {
  const {
    value,
    defaultValue = [0],
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    minStepsBetweenThumbs = 0,
    size = 60,
    thickness = 8,
    startAngle = -90,
    endAngle = 270,
    form,
    name,
    disabled = false,
    inverted = false,
    className,
    render,
    ref,
    onPointerMove: onPointerMoveProp,
    onPointerUp: onPointerUpProp,
    onPointerDown: onPointerDownProp,
    onKeyDown: onKeyDownProp,
    ...rootProps
  } = props;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    disabled,
    endAngle,
    inverted,
    max,
    min,
    minStepsBetweenThumbs,
    size,
    startAngle,
    step,
    thickness,
    thumbs: new Map(),
    valueIndexToChange: 0,
    values: value ?? defaultValue,
  }));

  const propsRef = useAsRef({
    onKeyDown: onKeyDownProp,
    onPointerDown: onPointerDownProp,
    onPointerMove: onPointerMoveProp,
    onPointerUp: onPointerUpProp,
    onValueChange,
    onValueCommit,
  });

  // kept: store identity stable for Provider value + useSyncExternalStore subscribe + effect deps
  const store = useMemo<Store>(
    () => ({
      addThumb: (index, thumbData) => {
        stateRef.current.thumbs.set(index, thumbData);
        store.notify();
      },
      getAngleFromValue: (value) => {
        const { min, max, inverted, startAngle, endAngle } = stateRef.current;
        let percent = (value - min) / (max - min);
        if (inverted) percent = 1 - percent;

        const totalAngle = (endAngle - startAngle + 360) % 360 || 360;
        const angle = startAngle + percent * totalAngle;

        return angle;
      },
      getPositionFromAngle: (angle) => {
        const { size } = stateRef.current;
        const radians = (angle * Math.PI) / 180;

        return {
          x: size * Math.cos(radians),
          y: size * Math.sin(radians),
        };
      },
      getState: () => stateRef.current,
      getValueFromPointer: (clientX, clientY, rect) => {
        const { min, max, inverted, startAngle, endAngle } = stateRef.current;
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const deltaX = clientX - centerX;
        const deltaY = clientY - centerY;
        let angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;

        if (angle < 0) angle += 360;

        angle = (angle - startAngle + 360) % 360;

        const totalAngle = (endAngle - startAngle + 360) % 360 || 360;

        let percent = angle / totalAngle;
        if (inverted) percent = 1 - percent;

        return min + percent * (max - min);
      },
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      removeThumb: (index) => {
        stateRef.current.thumbs.delete(index);
        store.notify();
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;

        if (key === "values" && Array.isArray(value)) {
          const hasChanged = String(stateRef.current.values) !== String(value);
          stateRef.current.values = value;
          if (hasChanged) {
            propsRef.current.onValueChange?.(value);
          }
        } else {
          stateRef.current[key] = value;
        }

        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
      updateValue: (value, atIndex, { commit = false } = {}) => {
        const { min, max, step, minStepsBetweenThumbs } = stateRef.current;
        const decimalCount = getDecimalCount(step);
        const snapToStep = roundValue(
          Math.round((value - min) / step) * step + min,
          decimalCount
        );
        const nextValue = clamp(snapToStep, [min, max]);

        const nextValues = getNextSortedValues(
          stateRef.current.values,
          nextValue,
          atIndex
        );

        if (
          hasMinStepsBetweenValues(nextValues, minStepsBetweenThumbs * step)
        ) {
          stateRef.current.valueIndexToChange = nextValues.indexOf(nextValue);
          const hasChanged =
            String(nextValues) !== String(stateRef.current.values);

          if (hasChanged) {
            stateRef.current.values = nextValues;
            propsRef.current.onValueChange?.(nextValues);
            if (commit) propsRef.current.onValueCommit?.(nextValues);
            store.notify();
          }
        }
      },
    }),
    [listenersRef, stateRef, propsRef]
  );

  useIsomorphicLayoutEffect(() => {
    if (value !== undefined) {
      store.setState("values", value);
    }
  }, [value, store]);

  useIsomorphicLayoutEffect(() => {
    const currentState = store.getState();

    if (currentState.min !== min) {
      store.setState("min", min);
    }
    if (currentState.max !== max) {
      store.setState("max", max);
    }
    if (currentState.step !== step) {
      store.setState("step", step);
    }
    if (currentState.minStepsBetweenThumbs !== minStepsBetweenThumbs) {
      store.setState("minStepsBetweenThumbs", minStepsBetweenThumbs);
    }
    if (currentState.size !== size) {
      store.setState("size", size);
    }
    if (currentState.thickness !== thickness) {
      store.setState("thickness", thickness);
    }
    if (currentState.startAngle !== startAngle) {
      store.setState("startAngle", startAngle);
    }
    if (currentState.endAngle !== endAngle) {
      store.setState("endAngle", endAngle);
    }
    if (currentState.disabled !== disabled) {
      store.setState("disabled", disabled);
    }
    if (currentState.inverted !== inverted) {
      store.setState("inverted", inverted);
    }
  }, [
    store,
    min,
    max,
    step,
    minStepsBetweenThumbs,
    size,
    thickness,
    startAngle,
    endAngle,
    disabled,
    inverted,
  ]);

  const [sliderElement, setSliderElement] = useState<RootElement | null>(null);
  const composedRef = useComposedRefs(ref, setSliderElement);
  const valuesBeforeSlideStartRef = useRef(value ?? defaultValue);

  const contextValue: SliderContextValue = {
    form,
    name,
  };

  const onSliderStart = (pointerValue: number) => {
    if (disabled) return;

    const values = store.getState().values;
    const closestIndex = getClosestValueIndex(values, pointerValue);
    store.setState("valueIndexToChange", closestIndex);
    store.updateValue(pointerValue, closestIndex);
  };

  const onSliderMove = (pointerValue: number) => {
    if (disabled) return;

    const valueIndexToChange = store.getState().valueIndexToChange;
    store.updateValue(pointerValue, valueIndexToChange);
  };

  const onSliderEnd = () => {
    if (disabled) return;

    const state = store.getState();
    const prevValue =
      valuesBeforeSlideStartRef.current[state.valueIndexToChange];
    const nextValue = state.values[state.valueIndexToChange];
    const hasChanged = nextValue !== prevValue;

    if (hasChanged) {
      onValueCommit?.(state.values);
    }
  };

  const onKeyDown = (event: ReactKeyboardEvent<RootElement>) => {
    propsRef.current.onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;

    const state = store.getState();
    const { values, valueIndexToChange, min, max, step } = state;
    const currentValue = values[valueIndexToChange] ?? min;

    if (event.key === "Home") {
      event.preventDefault();
      store.updateValue(min, 0, { commit: true });
    } else if (event.key === "End") {
      event.preventDefault();
      store.updateValue(max, values.length - 1, { commit: true });
    } else if (PAGE_KEYS.concat(ARROW_KEYS).includes(event.key)) {
      event.preventDefault();

      const isPageKey = PAGE_KEYS.includes(event.key);
      const isSkipKey =
        isPageKey || (event.shiftKey && ARROW_KEYS.includes(event.key));
      const multiplier = isSkipKey ? 10 : 1;

      let direction = 0;
      const isDecreaseKey = ["ArrowLeft", "ArrowUp", "PageUp"].includes(
        event.key
      );
      direction = isDecreaseKey ? -1 : 1;
      if (inverted) direction *= -1;

      const stepInDirection = step * multiplier * direction;
      store.updateValue(currentValue + stepInDirection, valueIndexToChange, {
        commit: true,
      });
    }
  };

  const onPointerDown = (event: ReactPointerEvent<RootElement>) => {
    propsRef.current.onPointerDown?.(event);
    if (event.defaultPrevented || disabled) return;

    const target = event.target as HTMLElement;
    target.setPointerCapture(event.pointerId);
    event.preventDefault();

    if (!disabled) {
      valuesBeforeSlideStartRef.current = store.getState().values;

      const thumbs = Array.from(store.getState().thumbs.values());
      const clickedThumb = thumbs.find((thumb) =>
        thumb.element.contains(target)
      );

      if (clickedThumb) {
        clickedThumb.element.focus();
        store.setState("valueIndexToChange", clickedThumb.index);
      } else if (sliderElement) {
        const rect = sliderElement.getBoundingClientRect();
        const pointerValue = store.getValueFromPointer(
          event.clientX,
          event.clientY,
          rect
        );
        onSliderStart(pointerValue);
      }
    }
  };

  const onPointerMove = (event: ReactPointerEvent<RootElement>) => {
    propsRef.current.onPointerMove?.(event);
    if (event.defaultPrevented || disabled) return;

    const target = event.target as HTMLElement;
    if (target.hasPointerCapture(event.pointerId) && sliderElement) {
      const rect = sliderElement.getBoundingClientRect();
      const pointerValue = store.getValueFromPointer(
        event.clientX,
        event.clientY,
        rect
      );
      onSliderMove(pointerValue);
    }
  };

  const onPointerUp = (event: ReactPointerEvent<RootElement>) => {
    propsRef.current.onPointerUp?.(event);
    if (event.defaultPrevented) return;

    const target = event.target as RootElement;
    if (target.hasPointerCapture(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
      onSliderEnd();
    }
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "relative touch-none select-none",
          disabled && "disabled-state",
          className
        ),
        onKeyDown,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        ref: composedRef,
        style: {
          height: `${size * 2 + 40}px`,
          width: `${size * 2 + 40}px`,
        },
      },
      rootProps
    ),
    render,
    state: {
      disabled: disabled ? "" : undefined,
      slot: "angle-slider",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <SliderContext.Provider value={contextValue}>
        {element}
      </SliderContext.Provider>
    </StoreContext.Provider>
  );
}
export function AngleSliderTrack(props: ComponentProps<"svg">) {
  const { className, children, ...trackProps } = props;

  const disabled = useStore((state) => state.disabled);
  const size = useStore((state) => state.size);
  const thickness = useStore((state) => state.thickness);
  const startAngle = useStore((state) => state.startAngle);
  const endAngle = useStore((state) => state.endAngle);

  const center = size + 20;
  const trackRadius = size;

  const totalAngle = (endAngle - startAngle + 360) % 360 || 360;
  const isFullCircle = totalAngle >= 359;

  const startRadians = (startAngle * Math.PI) / 180;
  const endRadians = (endAngle * Math.PI) / 180;

  const startX = center + trackRadius * Math.cos(startRadians);
  const startY = center + trackRadius * Math.sin(startRadians);
  const endX = center + trackRadius * Math.cos(endRadians);
  const endY = center + trackRadius * Math.sin(endRadians);

  const largeArcFlag = totalAngle > 180 ? 1 : 0;

  return (
    <svg
      aria-hidden="true"
      data-disabled={disabled ? "" : undefined}
      data-slot="angle-slider-track"
      focusable="false"
      height={center * 2}
      width={center * 2}
      {...trackProps}
      className={cn("absolute inset-0", className)}
    >
      {isFullCircle ? (
        <circle
          className="stroke-field-track"
          cx={center}
          cy={center}
          data-slot="angle-slider-track-rail"
          fill="none"
          r={trackRadius}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={thickness}
          vectorEffect="non-scaling-stroke"
        />
      ) : (
        <path
          className="stroke-field-track"
          d={`M ${startX} ${startY} A ${trackRadius} ${trackRadius} 0 ${largeArcFlag} 1 ${endX} ${endY}`}
          data-slot="angle-slider-track-rail"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={thickness}
          vectorEffect="non-scaling-stroke"
        />
      )}
      {children}
    </svg>
  );
}
export function AngleSliderRange(props: ComponentProps<"path">) {
  const { className, ...rangeProps } = props;

  const values = useStore((state) => state.values);
  const min = useStore((state) => state.min);
  const max = useStore((state) => state.max);
  const disabled = useStore((state) => state.disabled);
  const size = useStore((state) => state.size);
  const thickness = useStore((state) => state.thickness);
  const startAngle = useStore((state) => state.startAngle);
  const endAngle = useStore((state) => state.endAngle);

  const center = size + 20;
  const trackRadius = size;

  const sortedValues = [...values].sort((a, b) => a - b);

  const rangeStart = values.length <= 1 ? min : (sortedValues[0] ?? min);
  const rangeEnd =
    values.length <= 1
      ? (sortedValues[0] ?? min)
      : (sortedValues.at(-1) ?? max);

  const rangeStartPercent = (rangeStart - min) / (max - min);
  const rangeEndPercent = (rangeEnd - min) / (max - min);

  const totalAngle = (endAngle - startAngle + 360) % 360 || 360;
  const rangeStartAngle = startAngle + rangeStartPercent * totalAngle;
  const rangeEndAngle = startAngle + rangeEndPercent * totalAngle;

  const rangeStartRadians = (rangeStartAngle * Math.PI) / 180;
  const rangeEndRadians = (rangeEndAngle * Math.PI) / 180;

  const startX = center + trackRadius * Math.cos(rangeStartRadians);
  const startY = center + trackRadius * Math.sin(rangeStartRadians);
  const endX = center + trackRadius * Math.cos(rangeEndRadians);
  const endY = center + trackRadius * Math.sin(rangeEndRadians);

  const rangeAngle = (rangeEndAngle - rangeStartAngle + 360) % 360;
  const largeArcFlag = rangeAngle > 180 ? 1 : 0;

  if (rangeStart === rangeEnd) return null;

  return (
    <path
      d={`M ${startX} ${startY} A ${trackRadius} ${trackRadius} 0 ${largeArcFlag} 1 ${endX} ${endY}`}
      data-disabled={disabled ? "" : undefined}
      data-slot="angle-slider-range"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={thickness}
      vectorEffect="non-scaling-stroke"
      {...rangeProps}
      className={cn("stroke-field-range", className)}
    />
  );
}

interface AngleSliderThumbProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  index?: number;
}
export function AngleSliderThumb(props: AngleSliderThumbProps) {
  const { index: indexProp, className, render, ref, ...thumbProps } = props;

  const context = useSliderContext(THUMB_NAME);
  const store = useStoreContext(THUMB_NAME);
  const values = useStore((state) => state.values);
  const min = useStore((state) => state.min);
  const max = useStore((state) => state.max);
  const step = useStore((state) => state.step);
  const disabled = useStore((state) => state.disabled);
  const size = useStore((state) => state.size);

  const thumbId = useId();
  const [thumbElement, setThumbElement] = useState<ThumbElement | null>(null);
  const composedRef = useComposedRefs(ref, setThumbElement);

  const isFormControl = thumbElement
    ? context.form || !!thumbElement.closest("form")
    : true;

  const index = indexProp ?? 0;
  const value = values[index];

  useEffect(() => {
    if (thumbElement && value !== undefined) {
      store.addThumb(index, {
        element: thumbElement,
        id: thumbId,
        index,
        value,
      });

      return () => {
        store.removeThumb(index);
      };
    }
  }, [thumbElement, thumbId, index, value, store]);

  let thumbStyle: CSSProperties = {};
  if (value !== undefined) {
    const angle = store.getAngleFromValue(value);
    const position = store.getPositionFromAngle(angle);
    const center = size + 20;

    thumbStyle = {
      left: `${center + position.x}px`,
      position: "absolute",
      top: `${center + position.y}px`,
      transform: "translate(-50%, -50%)",
    };
  }

  const onFocus = (event: ReactFocusEvent<ThumbElement>) => {
    props.onFocus?.(event);
    if (event.defaultPrevented) return;

    store.setState("valueIndexToChange", index);
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-orientation": "vertical" as const,
        "aria-valuemax": max,
        "aria-valuemin": min,
        "aria-valuenow": value,
        className: cn(
          "focus-visible:focus-ring surface-glow disabled:disabled-state block size-4 shrink-0 rounded-full border border-field-track bg-field-range bg-clip-padding shadow-xs outline-none transition-[box-shadow,scale] before:absolute before:inset-0 before:rounded-full",
          className
        ),
        id: thumbId,
        onFocus,
        ref: composedRef,
        role: "slider",
        tabIndex: disabled ? undefined : 0,
      },
      thumbProps
    ),
    render,
    state: {
      disabled: disabled ? "" : undefined,
      slot: "angle-slider-thumb",
    },
  });

  if (value === undefined) return null;

  return (
    <span style={thumbStyle}>
      {element}
      {isFormControl && value !== undefined && (
        <VisuallyHiddenInput
          control={thumbElement}
          disabled={disabled}
          form={context.form}
          key={index}
          max={max}
          min={min}
          name={
            context.name
              ? context.name + (values.length > 1 ? "[]" : "")
              : undefined
          }
          step={step}
          type="number"
          value={value.toString()}
        />
      )}
    </span>
  );
}

interface AngleSliderValueProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  formatValue?: (value: number | number[]) => string;
  unit?: string;
}
export function AngleSliderValue(props: AngleSliderValueProps) {
  const {
    unit = "°",
    formatValue,
    className,
    style,
    render,
    children,
    ...valueProps
  } = props;

  const values = useStore((state) => state.values);
  const size = useStore((state) => state.size);
  const disabled = useStore((state) => state.disabled);

  const center = size + 20;

  let displayValue: string | number;
  if (formatValue) {
    displayValue = formatValue(values.length === 1 ? (values[0] ?? 0) : values);
  } else if (values.length === 1) {
    displayValue = `${values[0] ?? 0}${unit}`;
  } else {
    const sortedValues = [...values].sort((a, b) => a - b);
    displayValue = `${sortedValues[0]}${unit} - ${sortedValues.at(-1)}${unit}`;
  }

  const valueStyle: CSSProperties = {
    left: `${center}px`,
    position: "absolute",
    top: `${center}px`,
    transform: "translate(-50%, -50%)",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: children ?? displayValue,
        className: cn(
          "pointer-events-none flex select-none items-center justify-center font-medium text-foreground text-sm",
          className
        ),
        style: {
          ...valueStyle,
          ...style,
        },
      },
      valueProps
    ),
    render,
    state: {
      disabled: disabled ? "" : undefined,
      slot: "angle-slider-value",
    },
  });
}

export const useAngleSlider = useStore;
