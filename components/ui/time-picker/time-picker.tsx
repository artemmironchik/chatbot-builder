"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ClockIcon } from "lucide-react";
import {
  type ChangeEvent,
  type ComponentProps,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
import {
  popoverAnimation,
  popoverPopup,
  popoverPositioner,
} from "~/ui/config/popover";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import { Popover, PopoverPrimitive, PopoverTrigger } from "~/ui/popover";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useCallbackRef } from "~/hooks/use-callback-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

import {
  type Store,
  StoreContext,
  type StoreState,
  TimePickerContext,
  type TimePickerContextValue,
  TimePickerGroupContext,
  type TimePickerGroupContextValue,
  TimePickerInputGroupContext,
  type TimePickerInputGroupContextValue,
  useStoreContext,
  useTimePicker,
  useTimePickerContext,
  useTimePickerInputGroupContext,
} from "./context";
import {
  type ButtonProps,
  CLEAR_NAME,
  CONTENT_NAME,
  type ColumnData,
  clamp,
  DEFAULT_LOCALE,
  DEFAULT_SEGMENT_PLACEHOLDER,
  DEFAULT_STEP,
  type DivProps,
  focusFirst,
  formatTimeValue,
  getIs12Hour,
  INPUT_GROUP_NAME,
  INPUT_NAME,
  type InputElement,
  type InputGroupElement,
  LABEL_NAME,
  type Period,
  parseTimeString,
  SEGMENT_ARIA_LABEL,
  SEGMENTS,
  type Segment,
  type SegmentPlaceholder,
  sortNodes,
  TRIGGER_NAME,
  type TriggerElement,
  to12Hour,
  to24Hour,
} from "./utils";

export {
  TimePickerHour,
  TimePickerMinute,
  TimePickerPeriod,
  TimePickerSecond,
} from "./column";
export { useTimePicker } from "./context";

export interface TimePickerProps extends DivProps {
  defaultOpen?: boolean;
  defaultValue?: string;
  disabled?: boolean;
  hour12?: boolean;
  hourStep?: number;
  inputGroupClickAction?: "focus" | "open";
  invalid?: boolean;
  locale?: string;
  max?: string;
  min?: string;
  minuteStep?: number;
  name?: string;
  onOpenChange?: (open: boolean) => void;
  onValueChange?: (value: string) => void;
  open?: boolean;
  openOnFocus?: boolean;
  readOnly?: boolean;
  required?: boolean;
  secondStep?: number;
  segmentPlaceholder?: SegmentPlaceholder;
  showSeconds?: boolean;
  value?: string;
}

export function TimePicker(props: TimePickerProps) {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    openOnFocus = false,
    inputGroupClickAction = "focus",
    min,
    max,
    hourStep = DEFAULT_STEP,
    minuteStep = DEFAULT_STEP,
    secondStep = DEFAULT_STEP,
    segmentPlaceholder = DEFAULT_SEGMENT_PLACEHOLDER,
    locale = DEFAULT_LOCALE,
    hour12,
    name,
    render,
    disabled = false,
    invalid = false,
    readOnly = false,
    required = false,
    showSeconds = false,
    className,
    children,
    id,
    ...rootProps
  } = props;

  const instanceId = useId();
  const rootId = id ?? instanceId;
  const inputGroupId = useId();
  const labelId = useId();
  const triggerId = useId();

  const inputGroupRef = useRef<InputGroupElement>(null);
  const triggerRef = useRef<TriggerElement>(null);

  const [inputGroup, setInputGroup] = useState<InputGroupElement | null>(null);
  const isFormControl = inputGroup ? !!inputGroup.closest("form") : true;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    open: open ?? defaultOpen ?? false,
    openedViaFocus: false,
    value: valueProp ?? defaultValue ?? "",
  }));

  const propsRef = useAsRef({ onOpenChange, onValueChange });

  // kept: store identity is the cache key for useSyncExternalStore subscribers
  const store: Store = useMemo(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;

        if (key === "value" && typeof value === "string") {
          stateRef.current.value = value;
          propsRef.current.onValueChange?.(value);
        } else if (key === "open" && typeof value === "boolean") {
          stateRef.current.open = value;
          propsRef.current.onOpenChange?.(value);
          if (!value) {
            stateRef.current.openedViaFocus = false;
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
    }),
    [listenersRef, stateRef, propsRef]
  );

  const value = useTimePicker((state) => state.value, store);

  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined) {
      store.setState("value", valueProp);
    }
  }, [valueProp]);

  useIsomorphicLayoutEffect(() => {
    if (open !== undefined) {
      store.setState("open", open);
    }
  }, [open]);

  const storeOpen = useTimePicker((state) => state.open, store);

  const onPopoverOpenChange = (newOpen: boolean) =>
    store.setState("open", newOpen);

  const is12Hour = hour12 ?? getIs12Hour(locale);

  const normalizedPlaceholder =
    typeof segmentPlaceholder === "string"
      ? {
          hour: segmentPlaceholder,
          minute: segmentPlaceholder,
          period: segmentPlaceholder,
          second: segmentPlaceholder,
        }
      : {
          hour: segmentPlaceholder.hour ?? DEFAULT_SEGMENT_PLACEHOLDER,
          minute: segmentPlaceholder.minute ?? DEFAULT_SEGMENT_PLACEHOLDER,
          period: segmentPlaceholder.period ?? DEFAULT_SEGMENT_PLACEHOLDER,
          second: segmentPlaceholder.second ?? DEFAULT_SEGMENT_PLACEHOLDER,
        };

  const rootContext: TimePickerContextValue = {
    disabled,
    hourStep,
    id: rootId,
    inputGroupClickAction,
    inputGroupId,
    inputGroupRef,
    invalid,
    is12Hour,
    labelId,
    max,
    min,
    minuteStep,
    onInputGroupChange: setInputGroup,
    openOnFocus,
    readOnly,
    required,
    secondStep,
    segmentPlaceholder: normalizedPlaceholder,
    showSeconds,
    triggerId,
    triggerRef,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children,
        className: cn("relative", className),
      },
      rootProps
    ),
    render,
    state: {
      disabled: disabled ? "" : undefined,
      invalid: invalid ? "" : undefined,
      slot: "time-picker",
    },
  });

  return (
    <>
      <StoreContext.Provider value={store}>
        <TimePickerContext.Provider value={rootContext}>
          <Popover onOpenChange={onPopoverOpenChange} open={storeOpen}>
            {element}
          </Popover>
        </TimePickerContext.Provider>
      </StoreContext.Provider>
      {isFormControl && (
        <VisuallyHiddenInput
          control={inputGroup}
          disabled={disabled}
          name={name}
          readOnly={readOnly}
          required={required}
          type="hidden"
          value={value}
        />
      )}
    </>
  );
}

interface TimePickerLabelProps
  extends ComponentProps<"label">,
    useRender.ComponentProps<"label"> {}

export function TimePickerLabel(props: TimePickerLabelProps) {
  const { render, className, ...labelProps } = props;

  const { labelId } = useTimePickerContext(LABEL_NAME);

  return useRender({
    defaultTagName: "label",
    props: mergeProps<"label">(
      {
        className: cn(
          "peer-disabled:disabled-state font-medium text-sm leading-none peer-disabled:cursor-not-allowed",
          className
        ),
        id: labelId,
      },
      labelProps
    ),
    render,
    state: {
      slot: "time-picker-label",
    },
  });
}

export function TimePickerInputGroup(props: DivProps) {
  const {
    onPointerDown: onPointerDownProp,
    onClick: onClickProp,
    render,
    className,
    style,
    ref,
    ...inputGroupProps
  } = props;

  const {
    inputGroupId,
    labelId,
    onInputGroupChange,
    disabled,
    readOnly,
    invalid,
    segmentPlaceholder,
    inputGroupRef,
    triggerRef,
    inputGroupClickAction,
  } = useTimePickerContext(INPUT_GROUP_NAME);

  const store = useStoreContext(INPUT_GROUP_NAME);

  const composedRef = useComposedRefs(ref, inputGroupRef, onInputGroupChange);

  const inputRefsMap = useRef<Map<Segment, RefObject<InputElement | null>>>(
    new Map()
  );

  const onInputRegister = (
    segment: Segment,
    ref: RefObject<InputElement | null>
  ) => {
    inputRefsMap.current.set(segment, ref);
  };

  const onInputUnregister = (segment: Segment) => {
    inputRefsMap.current.delete(segment);
  };

  const getNextInput = (
    currentSegment: Segment
  ): RefObject<InputElement | null> | null => {
    const segmentOrder: Segment[] = ["hour", "minute", "second", "period"];
    const currentIndex = segmentOrder.indexOf(currentSegment);

    if (currentIndex === -1 || currentIndex === segmentOrder.length - 1) {
      return null;
    }

    for (let i = currentIndex + 1; i < segmentOrder.length; i++) {
      const nextSegment = segmentOrder[i];
      if (nextSegment) {
        const nextRef = inputRefsMap.current.get(nextSegment);
        if (nextRef?.current) {
          return nextRef;
        }
      }
    }

    return null;
  };

  const onPointerDown = (event: ReactPointerEvent<InputGroupElement>) => {
    onPointerDownProp?.(event);
    if (disabled || readOnly || event.defaultPrevented) return;

    const target = event.target as HTMLElement;

    if (target.tagName === "INPUT" || target.closest("input")) {
      return;
    }

    if (triggerRef.current?.contains(target)) {
      return;
    }

    event.preventDefault();
  };

  const onClick = (event: ReactMouseEvent<InputGroupElement>) => {
    onClickProp?.(event);
    if (disabled || readOnly || event.defaultPrevented) return;

    const target = event.target as HTMLElement;

    if (target.tagName === "INPUT" || target.closest("input")) {
      return;
    }

    if (triggerRef.current?.contains(target)) {
      return;
    }

    if (inputGroupClickAction === "open") {
      store.setState("open", true);
    } else {
      const activeElement = document.activeElement;
      const isInputAlreadyFocused =
        activeElement &&
        activeElement.tagName === "INPUT" &&
        inputGroupRef.current?.contains(activeElement);

      if (!isInputAlreadyFocused) {
        for (const segment of SEGMENTS) {
          const inputRef = inputRefsMap.current.get(segment);
          if (inputRef?.current) {
            inputRef.current.focus();
            inputRef.current.select();
            break;
          }
        }
      }
    }
  };

  const inputGroupContextValue: TimePickerInputGroupContextValue = {
    getNextInput,
    onInputRegister,
    onInputUnregister,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-invalid": invalid || undefined,
        "aria-labelledby": labelId,
        className: cn(
          // Layout & Size
          "flex h-field-md items-center gap-0.5 px-inset-3 sm:h-field-sm",
          inputShellBase,
          inputShellState,
          "cursor-text",
          className
        ),
        id: inputGroupId,
        onClick,
        onPointerDown,
        ref: composedRef,
        role: "group",
        style: {
          "--time-picker-hour-input-width": `${segmentPlaceholder.hour.length}ch`,
          "--time-picker-minute-input-width": `${segmentPlaceholder.minute.length}ch`,
          "--time-picker-period-input-width": `${Math.max(segmentPlaceholder.period.length, 2) + 1.5}ch`,
          "--time-picker-second-input-width": `${segmentPlaceholder.second.length}ch`,
          ...style,
        } as CSSProperties,
      },
      inputGroupProps
    ),
    render,
    state: {
      disabled: disabled ? "" : undefined,
      invalid: invalid ? "" : undefined,
      slot: "time-picker-input-group",
    },
  });

  return (
    <TimePickerInputGroupContext.Provider value={inputGroupContextValue}>
      {element}
    </TimePickerInputGroupContext.Provider>
  );
}

interface TimePickerInputProps
  extends Omit<ComponentProps<"input">, "type" | "value"> {
  segment: Segment;
}

export function TimePickerInput(props: TimePickerInputProps) {
  const {
    segment,
    onBlur: onBlurProp,
    onChange: onChangeProp,
    onClick: onClickProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    className,
    style,
    id,
    ref,
    ...inputProps
  } = props;

  const autoId = useId();
  const inputId = id ?? autoId;

  const {
    is12Hour,
    showSeconds,
    disabled,
    readOnly,
    segmentPlaceholder,
    openOnFocus,
  } = useTimePickerContext(INPUT_NAME);
  const store = useStoreContext(INPUT_NAME);
  const inputGroupContext = useTimePickerInputGroupContext(INPUT_NAME);

  const isDisabled = disabledProp || disabled;
  const isReadOnly = readOnlyProp || readOnly;

  const value = useTimePicker((state) => state.value);
  const timeValue = parseTimeString(value);

  const inputRef = useRef<HTMLInputElement>(null);
  const composedRef = useComposedRefs(ref, inputRef);

  useIsomorphicLayoutEffect(() => {
    if (segment) {
      inputGroupContext.onInputRegister(segment as Segment, inputRef);
      return () => inputGroupContext.onInputUnregister(segment as Segment);
    }
  }, [inputGroupContext, segment]);

  // kept: identity stability — used as dep of edit-sync useEffect
  const getSegmentValue = useCallbackRef(() => {
    if (!timeValue) {
      if (!segment) return "";
      return segmentPlaceholder[segment];
    }
    switch (segment) {
      case "hour": {
        if (timeValue.hour === undefined) return segmentPlaceholder.hour;
        if (is12Hour) {
          return to12Hour(timeValue.hour).hour.toString().padStart(2, "0");
        }
        return timeValue.hour.toString().padStart(2, "0");
      }
      case "minute":
        if (timeValue.minute === undefined) return segmentPlaceholder.minute;
        return timeValue.minute.toString().padStart(2, "0");
      case "second":
        if (timeValue.second === undefined) return segmentPlaceholder.second;
        return timeValue.second.toString().padStart(2, "0");
      case "period": {
        if (!timeValue || timeValue.hour === undefined)
          return segmentPlaceholder.period;
        return to12Hour(timeValue.hour).period;
      }
      default:
        return "";
    }
  });

  const [editValue, setEditValue] = useState(getSegmentValue());
  const [isEditing, setIsEditing] = useState(false);
  const [pendingDigit, setPendingDigit] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setEditValue(getSegmentValue());
      setPendingDigit(null);
    }
  }, [getSegmentValue, isEditing]);

  const updateTimeValue = (
    newSegmentValue: string | undefined,
    shouldCreateIfEmpty = false
  ) => {
    const placeholder = segment
      ? segmentPlaceholder[segment]
      : DEFAULT_SEGMENT_PLACEHOLDER;
    if (!newSegmentValue || newSegmentValue === placeholder) return;
    if (!(timeValue || shouldCreateIfEmpty)) return;

    const currentTime = timeValue ?? {};
    const newTime = { ...currentTime };

    switch (segment) {
      case "hour": {
        const displayHour = Number.parseInt(newSegmentValue, 10);
        if (!Number.isNaN(displayHour)) {
          if (is12Hour) {
            const clampedHour = clamp(displayHour, 1, 12);
            let currentPeriod: Period;
            if (timeValue?.period !== undefined) {
              currentPeriod = timeValue.period;
            } else if (timeValue?.hour === undefined) {
              const now = new Date();
              currentPeriod = to12Hour(now.getHours()).period;
            } else {
              currentPeriod = to12Hour(timeValue.hour).period;
            }
            const hour24 = to24Hour(clampedHour, currentPeriod);
            newTime.hour = hour24;
            if (timeValue?.period !== undefined) {
              newTime.period = timeValue.period;
            }
          } else {
            newTime.hour = clamp(displayHour, 0, 23);
          }
        }
        break;
      }
      case "minute": {
        const minute = Number.parseInt(newSegmentValue, 10);
        if (!Number.isNaN(minute)) {
          newTime.minute = clamp(minute, 0, 59);
        }
        break;
      }
      case "second": {
        const second = Number.parseInt(newSegmentValue, 10);
        if (!Number.isNaN(second)) {
          newTime.second = clamp(second, 0, 59);
        }
        break;
      }
      case "period": {
        if (newSegmentValue === "AM" || newSegmentValue === "PM") {
          newTime.period = newSegmentValue;
          if (timeValue && timeValue.hour !== undefined) {
            const currentDisplay = to12Hour(timeValue.hour);
            newTime.hour = to24Hour(currentDisplay.hour, newSegmentValue);
          }
        }
        break;
      }
      default:
        break;
    }

    const newValue = formatTimeValue(newTime, showSeconds);
    store.setState("value", newValue);
  };

  const onBlur = (event: ReactFocusEvent<InputElement>) => {
    onBlurProp?.(event);
    if (event.defaultPrevented) return;

    setIsEditing(false);

    const placeholder = segment
      ? segmentPlaceholder[segment]
      : DEFAULT_SEGMENT_PLACEHOLDER;
    if (editValue && editValue !== placeholder && editValue.length > 0) {
      let valueToUpdate = editValue;

      if (segment !== "period") {
        if (editValue.length === 2) {
          valueToUpdate = editValue;
        } else if (editValue.length === 1) {
          const numValue = Number.parseInt(editValue, 10);
          if (!Number.isNaN(numValue)) {
            valueToUpdate = numValue.toString().padStart(2, "0");
          }
        }
      }

      updateTimeValue(valueToUpdate, true);

      queueMicrotask(() => {
        const currentTimeValue = parseTimeString(store.getState().value);
        if (currentTimeValue) {
          const now = new Date();
          const newTime = { ...currentTimeValue };
          let needsUpdate = false;

          if (newTime.hour === undefined) {
            newTime.hour = now.getHours();
            needsUpdate = true;
          }

          if (newTime.minute === undefined) {
            newTime.minute = now.getMinutes();
            needsUpdate = true;
          }

          if (showSeconds && newTime.second === undefined) {
            newTime.second = now.getSeconds();
            needsUpdate = true;
          }

          if (needsUpdate) {
            const newValue = formatTimeValue(newTime, showSeconds);
            store.setState("value", newValue);
          }
        }
      });
    }

    setEditValue(getSegmentValue());
    setPendingDigit(null);
  };

  const onChange = (event: ChangeEvent<InputElement>) => {
    onChangeProp?.(event);
    if (event.defaultPrevented) return;

    let newValue = event.target.value;

    const placeholder = segment
      ? segmentPlaceholder[segment]
      : DEFAULT_SEGMENT_PLACEHOLDER;
    if (
      editValue === placeholder &&
      newValue.length > 0 &&
      newValue !== placeholder
    ) {
      newValue = newValue.replace(new RegExp(`^${placeholder}`), "");
    }

    if (segment === "period") {
      const firstChar = newValue.charAt(0).toUpperCase();
      let newPeriod: Period | null = null;

      if (firstChar === "A" || firstChar === "1") {
        newPeriod = "AM";
      } else if (firstChar === "P" || firstChar === "2") {
        newPeriod = "PM";
      }

      if (newPeriod) {
        setEditValue(newPeriod);
        updateTimeValue(newPeriod, true);
        queueMicrotask(() => {
          inputRef.current?.select();
        });
      }
      return;
    }

    if (segment === "hour" || segment === "minute" || segment === "second") {
      newValue = newValue.replace(/\D/g, "");
    }

    if (newValue.length > 2) {
      newValue = newValue.slice(0, 2);
    }
    if (segment === "hour" || segment === "minute" || segment === "second") {
      const numValue = Number.parseInt(newValue, 10);

      if (!Number.isNaN(numValue) && newValue.length > 0) {
        if (pendingDigit !== null && newValue.length === 1) {
          const twoDigitValue = pendingDigit + newValue;
          const combinedNum = Number.parseInt(twoDigitValue, 10);

          if (!Number.isNaN(combinedNum)) {
            const paddedValue = combinedNum.toString().padStart(2, "0");
            setEditValue(paddedValue);
            updateTimeValue(paddedValue, true);
            setPendingDigit(null);

            queueMicrotask(() => {
              if (segment) {
                const nextInputRef = inputGroupContext.getNextInput(segment);
                if (nextInputRef?.current) {
                  nextInputRef.current.focus();
                  nextInputRef.current.select();
                }
              }
            });
            return;
          }
        }

        const maxFirstDigit = segment === "hour" ? (is12Hour ? 1 : 2) : 5;

        const firstDigit = Number.parseInt(newValue[0] ?? "0", 10);
        const shouldAutoAdvance = firstDigit > maxFirstDigit;

        if (newValue.length === 1) {
          if (shouldAutoAdvance) {
            const paddedValue = numValue.toString().padStart(2, "0");
            setEditValue(paddedValue);
            updateTimeValue(paddedValue, true);
            setPendingDigit(null);

            queueMicrotask(() => {
              if (segment) {
                const nextInputRef = inputGroupContext.getNextInput(segment);
                if (nextInputRef?.current) {
                  nextInputRef.current.focus();
                  nextInputRef.current.select();
                }
              }
            });
          } else {
            const paddedValue = numValue.toString().padStart(2, "0");
            setEditValue(paddedValue);
            setPendingDigit(newValue);
            queueMicrotask(() => {
              inputRef.current?.select();
            });
          }
        } else if (newValue.length === 2) {
          const paddedValue = numValue.toString().padStart(2, "0");
          setEditValue(paddedValue);
          updateTimeValue(paddedValue, true);
          setPendingDigit(null);

          queueMicrotask(() => {
            if (segment) {
              const nextInputRef = inputGroupContext.getNextInput(segment);
              if (nextInputRef?.current) {
                nextInputRef.current.focus();
                nextInputRef.current.select();
              }
            }
          });
        }
      } else if (newValue.length === 0) {
        setEditValue("");
        setPendingDigit(null);
      }
    }
  };

  const onClick = (event: ReactMouseEvent<InputElement>) => {
    onClickProp?.(event);
    if (event.defaultPrevented) return;

    event.currentTarget.select();
  };

  const onFocus = (event: ReactFocusEvent<InputElement>) => {
    onFocusProp?.(event);
    if (event.defaultPrevented) return;

    setIsEditing(true);
    setPendingDigit(null);

    if (openOnFocus && !store.getState().open) {
      store.setState("openedViaFocus", true);
      store.setState("open", true);
    }

    queueMicrotask(() => event.target.select());
  };

  const onKeyDown = (event: ReactKeyboardEvent<InputElement>) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();

      const goToPrevious = event.key === "ArrowLeft";
      const inputGroup = inputRef.current?.closest(
        '[data-slot="time-picker-input-group"]'
      );

      if (inputGroup && inputRef.current) {
        const allInputs = Array.from(
          inputGroup.querySelectorAll('input[type="text"]')
        ) as HTMLInputElement[];
        const currentIdx = allInputs.indexOf(inputRef.current);

        if (currentIdx !== -1) {
          const targetIdx = goToPrevious
            ? Math.max(0, currentIdx - 1)
            : Math.min(allInputs.length - 1, currentIdx + 1);

          const targetInput = allInputs[targetIdx];
          if (targetInput && targetInput !== inputRef.current) {
            targetInput.focus();
            targetInput.select();
          }
        }
      }
      return;
    }

    if (event.key === "Backspace" || event.key === "Delete") {
      const input = inputRef.current;
      if (
        input &&
        input.selectionStart === 0 &&
        input.selectionEnd === input.value.length
      ) {
        event.preventDefault();
        const placeholder = segment
          ? segmentPlaceholder[segment]
          : DEFAULT_SEGMENT_PLACEHOLDER;
        setEditValue(placeholder);
        setPendingDigit(null);

        if (timeValue) {
          const newTime = { ...timeValue };
          switch (segment) {
            case "hour":
              newTime.hour = undefined;
              break;
            case "minute":
              newTime.minute = undefined;
              break;
            case "second":
              newTime.second = undefined;
              break;
            case "period":
              newTime.period = undefined;
              break;
            default:
              break;
          }

          if (
            newTime.hour !== undefined ||
            newTime.minute !== undefined ||
            newTime.second !== undefined ||
            newTime.period !== undefined
          ) {
            const newValue = formatTimeValue(newTime, showSeconds);
            store.setState("value", newValue);
          } else {
            store.setState("value", "");
          }
        } else {
          store.setState("value", "");
        }

        queueMicrotask(() => {
          inputRef.current?.select();
        });
        return;
      }
    }

    if (segment === "period") {
      const key = event.key.toLowerCase();
      if (key === "a" || key === "p" || key === "1" || key === "2") {
        event.preventDefault();
        let newPeriod: Period;
        if (key === "a" || key === "1") {
          newPeriod = "AM";
        } else {
          newPeriod = "PM";
        }
        setEditValue(newPeriod);
        updateTimeValue(newPeriod, true);
        queueMicrotask(() => {
          inputRef.current?.select();
        });
      } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const placeholder = segmentPlaceholder.period;
        const currentPeriod =
          editValue === placeholder || editValue === "" ? "AM" : editValue;
        const newPeriod =
          currentPeriod === "AM" || currentPeriod === "A" ? "PM" : "AM";
        setEditValue(newPeriod);
        updateTimeValue(newPeriod, true);
        queueMicrotask(() => {
          inputRef.current?.select();
        });
      }
      return;
    }

    if (event.key === "Tab") {
      const placeholder = segment
        ? segmentPlaceholder[segment]
        : DEFAULT_SEGMENT_PLACEHOLDER;
      if (editValue && editValue.length > 0 && editValue !== placeholder) {
        if (editValue.length === 2) {
          updateTimeValue(editValue, true);
        } else if (editValue.length === 1) {
          const numValue = Number.parseInt(editValue, 10);
          if (!Number.isNaN(numValue)) {
            const paddedValue = numValue.toString().padStart(2, "0");
            updateTimeValue(paddedValue, true);
          }
        }
      }
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const placeholder = segment
        ? segmentPlaceholder[segment]
        : DEFAULT_SEGMENT_PLACEHOLDER;
      if (editValue && editValue.length > 0 && editValue !== placeholder) {
        if (editValue.length === 2) {
          updateTimeValue(editValue, true);
        } else if (editValue.length === 1) {
          const numValue = Number.parseInt(editValue, 10);
          if (!Number.isNaN(numValue)) {
            const paddedValue = numValue.toString().padStart(2, "0");
            updateTimeValue(paddedValue, true);
          }
        }
      }
      queueMicrotask(() => {
        inputRef.current?.select();
      });
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setEditValue(getSegmentValue());
      inputRef.current?.blur();
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      const placeholder = segment
        ? segmentPlaceholder[segment]
        : DEFAULT_SEGMENT_PLACEHOLDER;
      if (editValue === placeholder || editValue === "") {
        const defaultValue = segment === "hour" ? (is12Hour ? 12 : 0) : 0;
        const formattedValue = defaultValue.toString().padStart(2, "0");
        setEditValue(formattedValue);
        updateTimeValue(formattedValue, true);
        queueMicrotask(() => {
          inputRef.current?.select();
        });
        return;
      }
      const currentValue = Number.parseInt(editValue, 10);
      if (!Number.isNaN(currentValue)) {
        let newValue: number;
        switch (segment) {
          case "hour":
            if (is12Hour) {
              newValue = currentValue === 12 ? 1 : currentValue + 1;
            } else {
              newValue = currentValue === 23 ? 0 : currentValue + 1;
            }
            break;
          case "minute":
          case "second":
            newValue = currentValue === 59 ? 0 : currentValue + 1;
            break;
          default:
            return;
        }
        const formattedValue = newValue.toString().padStart(2, "0");
        setEditValue(formattedValue);
        updateTimeValue(formattedValue, true);
        queueMicrotask(() => {
          inputRef.current?.select();
        });
      }
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const placeholder = segment
        ? segmentPlaceholder[segment]
        : DEFAULT_SEGMENT_PLACEHOLDER;
      if (editValue === placeholder || editValue === "") {
        const defaultValue = segment === "hour" ? (is12Hour ? 12 : 23) : 59;
        const formattedValue = defaultValue.toString().padStart(2, "0");
        setEditValue(formattedValue);
        updateTimeValue(formattedValue, true);
        queueMicrotask(() => {
          inputRef.current?.select();
        });
        return;
      }
      const currentValue = Number.parseInt(editValue, 10);
      if (!Number.isNaN(currentValue)) {
        let newValue: number;
        switch (segment) {
          case "hour":
            if (is12Hour) {
              newValue = currentValue === 1 ? 12 : currentValue - 1;
            } else {
              newValue = currentValue === 0 ? 23 : currentValue - 1;
            }
            break;
          case "minute":
          case "second":
            newValue = currentValue === 0 ? 59 : currentValue - 1;
            break;
          default:
            return;
        }
        const formattedValue = newValue.toString().padStart(2, "0");
        setEditValue(formattedValue);
        updateTimeValue(formattedValue, true);
        queueMicrotask(() => {
          inputRef.current?.select();
        });
      }
    }
  };

  const displayValue = isEditing ? editValue : getSegmentValue();
  const isPlaceholder =
    !isEditing && displayValue === segmentPlaceholder[segment as Segment];

  const segmentWidth = segment
    ? `var(--time-picker-${segment}-input-width)`
    : "2ch";

  return (
    <input
      aria-label={segment ? SEGMENT_ARIA_LABEL[segment as Segment] : undefined}
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      data-slot="time-picker-input"
      id={inputId}
      inputMode={segment === "period" ? "text" : "numeric"}
      spellCheck={false}
      translate="no"
      type="text"
      {...inputProps}
      className={cn(
        // Layout & Size
        "inline-flex h-full items-center justify-center",
        // Shape & Border
        "border-0 bg-transparent outline-none",
        // Typography
        "text-center text-sm tabular-nums",
        // Transitions
        "transition-colors",
        // Focus state
        "focus:bg-transparent",
        // Disabled state
        "disabled:disabled-state disabled:cursor-not-allowed",
        isPlaceholder && "text-placeholder",
        className
      )}
      disabled={isDisabled}
      onBlur={onBlur}
      onChange={onChange}
      onClick={onClick}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      readOnly={isReadOnly}
      ref={composedRef}
      style={{ width: segmentWidth, ...style }}
      value={displayValue}
    />
  );
}

export function TimePickerTrigger(props: ButtonProps) {
  const {
    className,
    children,
    disabled: disabledProp,
    ref,
    ...triggerProps
  } = props;

  const { triggerId, disabled, triggerRef } =
    useTimePickerContext(TRIGGER_NAME);

  const isDisabled = disabledProp || disabled;

  const composedRef = useComposedRefs(ref, triggerRef);

  return (
    <PopoverTrigger
      data-slot="time-picker-trigger"
      disabled={isDisabled}
      id={triggerId}
      ref={composedRef}
      type="button"
      {...triggerProps}
      className={cn(
        "disabled:disabled-state ml-auto flex items-center text-muted-foreground transition-colors hover:text-foreground [&>svg:not([class*='size-'])]:size-4",
        className
      )}
    >
      {children ?? <ClockIcon />}
    </PopoverTrigger>
  );
}

interface TimePickerContentProps {
  align?: "start" | "center" | "end";
  children?: ReactNode;
  className?: string;
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
}

export function TimePickerContent(props: TimePickerContentProps) {
  const {
    side = "bottom",
    align = "start",
    sideOffset = 6,
    className,
    children,
  } = props;

  const store = useStoreContext(CONTENT_NAME);
  const { inputGroupRef } = useTimePickerContext(CONTENT_NAME);
  const columnsRef = useRef<Map<string, Omit<ColumnData, "id">>>(new Map());

  const onColumnRegister = (column: ColumnData) => {
    columnsRef.current.set(column.id, column);
  };

  const onColumnUnregister = (id: string) => {
    columnsRef.current.delete(id);
  };

  // kept: identity stability — used as dep of focus-first useEffect
  const getColumns = useCallbackRef(() => {
    const columns = Array.from(columnsRef.current.entries())
      .map(([id, { ref, getSelectedItemRef, getItems }]) => ({
        getItems,
        getSelectedItemRef,
        id,
        ref,
      }))
      .filter((c) => c.ref.current !== null);
    return sortNodes(columns);
  });

  const groupContextValue: TimePickerGroupContextValue = {
    getColumns,
    onColumnRegister,
    onColumnUnregister,
  };

  const isOpen = useTimePicker((state) => state.open);

  useEffect(() => {
    if (!isOpen) return;

    const { openedViaFocus } = store.getState();
    if (openedViaFocus) {
      store.setState("openedViaFocus", false);
      return;
    }

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const columns = getColumns();
        const firstColumn = columns[0];
        if (!firstColumn) return;

        const items = firstColumn.getItems();
        const selectedItem = items.find((item) => item.selected);
        const candidateRefs = selectedItem
          ? [selectedItem.ref, ...items.map((item) => item.ref)]
          : items.map((item) => item.ref);

        for (const column of columns) {
          const selected = column.getItems().find((item) => item.selected)
            ?.ref.current;
          if (!selected) continue;
          const viewport = selected.closest<HTMLElement>(
            '[data-slot="scroll-area-viewport"]'
          );
          if (!viewport) continue;
          const viewportRect = viewport.getBoundingClientRect();
          const itemRect = selected.getBoundingClientRect();
          const offsetWithinViewport =
            itemRect.top - viewportRect.top + viewport.scrollTop;
          viewport.scrollTop = Math.max(
            0,
            offsetWithinViewport -
              viewport.clientHeight / 2 +
              itemRect.height / 2
          );
        }
        focusFirst(candidateRefs, true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [isOpen, getColumns, store]);

  return (
    <TimePickerGroupContext.Provider value={groupContextValue}>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
          align={align}
          anchor={inputGroupRef}
          className={cn(popoverPositioner, "z-50 max-w-(--available-width)")}
          side={side}
          sideOffset={sideOffset}
        >
          <PopoverPrimitive.Popup
            className={cn(
              popoverPopup,
              popoverAnimation,
              "flex w-fit min-w-fit!",
              className
            )}
            data-slot="time-picker-content"
          >
            {children}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </TimePickerGroupContext.Provider>
  );
}

interface TimePickerSeparatorProps
  extends ComponentProps<"span">,
    useRender.ComponentProps<"span"> {}

export function TimePickerSeparator(props: TimePickerSeparatorProps) {
  const { render, className, children, ...separatorProps } = props;
  const value = useTimePicker((state) => state.value);

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        "aria-hidden": "true",
        children: children ?? ":",
        className: cn(!value && "text-placeholder", className),
      },
      separatorProps
    ),
    render,
    state: {
      slot: "time-picker-separator",
    },
  });
}

export function TimePickerClear(props: ButtonProps) {
  const {
    render,
    className,
    children,
    disabled: disabledProp,
    ...clearProps
  } = props;

  const { disabled, readOnly } = useTimePickerContext(CLEAR_NAME);
  const store = useStoreContext(CLEAR_NAME);

  const isDisabled = disabledProp || disabled;

  const onClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    clearProps.onClick?.(event);
    if (event.defaultPrevented) return;

    event.preventDefault();
    if (disabled || readOnly) return;
    store.setState("value", "");
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        children: children ?? "Clear",
        className: cn(
          "disabled:disabled-state inline-flex items-center justify-center rounded-sm font-medium text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
          className
        ),
        disabled: isDisabled,
        onClick,
        type: "button",
      },
      clearProps
    ),
    render,
    state: {
      slot: "time-picker-clear",
    },
  });
}
