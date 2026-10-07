"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  useId,
  useRef,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";
import { ScrollArea } from "~/ui/scroll-area";

import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";

import { cn } from "~/lib/cn";

import {
  TimePickerColumnContext,
  type TimePickerColumnContextValue,
  useStoreContext,
  useTimePicker,
  useTimePickerColumnContext,
  useTimePickerContext,
  useTimePickerGroupContext,
} from "./context";
import {
  type ButtonProps,
  COLUMN_ITEM_NAME,
  COLUMN_NAME,
  type ColumnElement,
  type ColumnItemElement,
  type DivProps,
  focusFirst,
  formatTimeValue,
  HOUR_NAME,
  MINUTE_NAME,
  PERIOD_NAME,
  PERIODS,
  type Period,
  parseTimeString,
  SECOND_NAME,
  type SegmentFormat,
  sortNodes,
  to12Hour,
  to24Hour,
} from "./utils";

interface TimePickerColumnProps extends DivProps {}

function TimePickerColumn(props: TimePickerColumnProps) {
  const { children, className, ref, ...columnProps } = props;

  const columnId = useId();
  const columnRef = useRef<ColumnElement | null>(null);
  const composedRef = useComposedRefs(ref, columnRef);

  const itemsRef = useRef<
    Map<
      number | string,
      {
        ref: RefObject<ColumnItemElement | null>;
        selected: boolean;
      }
    >
  >(new Map());

  const groupContext = useTimePickerGroupContext(COLUMN_NAME);

  const onItemRegister = (
    value: number | string,
    ref: RefObject<HTMLButtonElement | null>,
    selected: boolean
  ) => {
    itemsRef.current.set(value, { ref, selected });
  };

  const onItemUnregister = (value: number | string) => {
    itemsRef.current.delete(value);
  };

  const getItems = () => {
    const items = Array.from(itemsRef.current.entries())
      .map(([value, { ref, selected }]) => ({
        ref,
        selected,
        value,
      }))
      .filter((item) => item.ref.current);
    return sortNodes(items);
  };

  const getSelectedItemRef = () => {
    const items = getItems();
    return items.find((item) => item.selected)?.ref ?? null;
  };

  useIsomorphicLayoutEffect(() => {
    groupContext.onColumnRegister({
      getItems,
      getSelectedItemRef,
      id: columnId,
      ref: columnRef,
    });
    return () => groupContext.onColumnUnregister(columnId);
  }, [groupContext, columnId, getSelectedItemRef, getItems]);

  const columnContextValue: TimePickerColumnContextValue = {
    getItems,
    onItemRegister,
    onItemUnregister,
  };

  return (
    <TimePickerColumnContext.Provider value={columnContextValue}>
      <div
        data-slot="time-picker-column"
        ref={composedRef}
        {...columnProps}
        className={cn("flex flex-col not-last:border-r", className)}
      >
        <ScrollArea scrollFade viewportClassName="max-h-50">
          <div className="flex flex-col gap-1 p-1">{children}</div>
        </ScrollArea>
      </div>
    </TimePickerColumnContext.Provider>
  );
}

interface TimePickerColumnItemProps extends ButtonProps {
  format?: SegmentFormat;
  selected?: boolean;
  value: number | string;
}

function TimePickerColumnItem(props: TimePickerColumnItemProps) {
  const {
    value,
    selected = false,
    format = "numeric",
    className,
    ref,
    ...itemProps
  } = props;

  const itemRef = useRef<ColumnItemElement | null>(null);
  const composedRef = useComposedRefs(ref, itemRef);
  const columnContext = useTimePickerColumnContext(COLUMN_ITEM_NAME);
  const groupContext = useTimePickerGroupContext(COLUMN_ITEM_NAME);

  useIsomorphicLayoutEffect(() => {
    columnContext.onItemRegister(value, itemRef, selected);
    return () => columnContext.onItemUnregister(value);
  }, [columnContext, value, selected]);

  const onClick = (event: ReactMouseEvent<ColumnItemElement>) => {
    itemProps.onClick?.(event);
    if (event.defaultPrevented) return;

    itemRef.current?.focus();
  };

  const onKeyDown = (event: ReactKeyboardEvent<ColumnItemElement>) => {
    itemProps.onKeyDown?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const items = columnContext.getItems().sort((a, b) => {
        if (typeof a.value === "number" && typeof b.value === "number") {
          return a.value - b.value;
        }
        return 0;
      });
      const currentIndex = items.findIndex((item) => item.value === value);

      let nextIndex: number;
      if (event.key === "ArrowUp") {
        nextIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
      } else {
        nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
      }

      const nextItem = items[nextIndex];
      nextItem?.ref.current?.focus();
      nextItem?.ref.current?.click();
    } else if (
      (event.key === "Tab" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight") &&
      groupContext
    ) {
      event.preventDefault();

      queueMicrotask(() => {
        const columns = groupContext.getColumns();

        if (columns.length === 0) return;

        const currentColumnIndex = columns.findIndex(
          (c) => c.ref.current?.contains(itemRef.current) ?? false
        );

        if (currentColumnIndex === -1) return;

        const goToPrevious =
          event.key === "ArrowLeft" || (event.key === "Tab" && event.shiftKey);

        const nextColumnIndex = goToPrevious
          ? currentColumnIndex > 0
            ? currentColumnIndex - 1
            : columns.length - 1
          : currentColumnIndex < columns.length - 1
            ? currentColumnIndex + 1
            : 0;

        const nextColumn = columns[nextColumnIndex];
        if (nextColumn?.ref.current) {
          const items = nextColumn.getItems();
          const selectedItem = items.find((item) => item.selected);

          const candidateRefs = selectedItem
            ? [selectedItem.ref, ...items.map((item) => item.ref)]
            : items.map((item) => item.ref);

          focusFirst(candidateRefs, false);
        }
      });
    }
  };

  const formattedValue =
    typeof value === "number" && format === "2-digit"
      ? value.toString().padStart(2, "0")
      : value.toString();

  return (
    <button
      type="button"
      {...itemProps}
      className={cn(
        // Layout & Size
        "w-full px-3 py-1.5",
        // Shape & Border
        "rounded outline-none",
        // Typography
        "text-left text-sm",
        // Hover state
        "hover:bg-accent hover:text-accent-foreground",
        // Focus state
        "focus-visible:focus-ring",
        // Selected state
        "data-selected:bg-primary data-selected:text-primary-foreground data-selected:hover:bg-primary data-selected:hover:text-primary-foreground",
        className
      )}
      data-selected={selected ? "" : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      ref={composedRef}
    >
      {formattedValue}
    </button>
  );
}

interface TimePickerHourProps extends DivProps {
  format?: SegmentFormat;
}

export function TimePickerHour(props: TimePickerHourProps) {
  const { render, format = "numeric", className, ...hourProps } = props;

  const { is12Hour, hourStep, showSeconds } = useTimePickerContext(HOUR_NAME);
  const store = useStoreContext(HOUR_NAME);

  const value = useTimePicker((state) => state.value);
  const timeValue = parseTimeString(value);

  const hours = Array.from(
    {
      length: is12Hour ? Math.ceil(12 / hourStep) : Math.ceil(24 / hourStep),
    },
    (_, i) => {
      if (is12Hour) {
        const hour = (i * hourStep) % 12;
        return hour === 0 ? 12 : hour;
      }
      return i * hourStep;
    }
  );

  const onHourSelect = (displayHour: number) => {
    const now = new Date();
    const currentTime = timeValue ?? {};

    let hour24 = displayHour;
    if (is12Hour) {
      let currentPeriod: Period;
      if (timeValue?.period !== undefined) {
        currentPeriod = timeValue.period;
      } else if (timeValue?.hour === undefined) {
        currentPeriod = to12Hour(now.getHours()).period;
      } else {
        currentPeriod = to12Hour(timeValue.hour).period;
      }
      hour24 = to24Hour(displayHour, currentPeriod);
    }

    const newTime = { ...currentTime, hour: hour24 };
    if (timeValue && timeValue.period !== undefined) {
      newTime.period = timeValue.period;
    }

    if (newTime.minute === undefined) {
      newTime.minute = now.getMinutes();
    }

    if (showSeconds && newTime.second === undefined) {
      newTime.second = now.getSeconds();
    }

    const newValue = formatTimeValue(newTime, showSeconds);
    store.setState("value", newValue);
  };

  const now = new Date();
  const referenceHour = timeValue?.hour ?? now.getHours();
  const displayHour = is12Hour ? to12Hour(referenceHour).hour : referenceHour;

  const hoursContent = hours.map((hour) => (
    <TimePickerColumnItem
      format={format}
      key={hour}
      onClick={() => onHourSelect(hour)}
      selected={displayHour === hour}
      value={hour}
    />
  ));

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: hoursContent,
        className: cn("flex flex-col gap-1 p-1", className),
      },
      hourProps
    ),
    render: render || undefined,
    state: {
      slot: "time-picker-hour",
    },
  });

  if (render) {
    return element;
  }

  return (
    <TimePickerColumn
      data-slot="time-picker-hour"
      {...hourProps}
      className={className}
    >
      {hoursContent}
    </TimePickerColumn>
  );
}

interface TimePickerMinuteProps extends DivProps {
  format?: SegmentFormat;
}

export function TimePickerMinute(props: TimePickerMinuteProps) {
  const { render, format = "2-digit", className, ...minuteProps } = props;

  const { minuteStep, showSeconds } = useTimePickerContext(MINUTE_NAME);
  const store = useStoreContext(MINUTE_NAME);

  const value = useTimePicker((state) => state.value);
  const timeValue = parseTimeString(value);

  const minutes = Array.from(
    { length: Math.ceil(60 / minuteStep) },
    (_, i) => i * minuteStep
  );

  const onMinuteSelect = (minute: number) => {
    const now = new Date();
    const currentTime = timeValue ?? {};
    const newTime = { ...currentTime, minute };

    if (newTime.hour === undefined) {
      newTime.hour = now.getHours();
    }

    if (showSeconds && newTime.second === undefined) {
      newTime.second = now.getSeconds();
    }

    const newValue = formatTimeValue(newTime, showSeconds);
    store.setState("value", newValue);
  };

  const now = new Date();
  const referenceMinute = timeValue?.minute ?? now.getMinutes();

  const minutesContent = minutes.map((minute) => (
    <TimePickerColumnItem
      format={format}
      key={minute}
      onClick={() => onMinuteSelect(minute)}
      selected={referenceMinute === minute}
      value={minute}
    />
  ));

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: minutesContent,
        className: cn("flex flex-col gap-1 p-1", className),
      },
      minuteProps
    ),
    render: render || undefined,
    state: {
      slot: "time-picker-minute",
    },
  });

  if (render) {
    return element;
  }

  return (
    <TimePickerColumn
      data-slot="time-picker-minute"
      {...minuteProps}
      className={className}
    >
      {minutesContent}
    </TimePickerColumn>
  );
}

interface TimePickerSecondProps extends DivProps {
  format?: SegmentFormat;
}

export function TimePickerSecond(props: TimePickerSecondProps) {
  const { render, format = "2-digit", className, ...secondProps } = props;

  const { secondStep } = useTimePickerContext(SECOND_NAME);
  const store = useStoreContext(SECOND_NAME);

  const value = useTimePicker((state) => state.value);
  const timeValue = parseTimeString(value);

  const seconds = Array.from(
    { length: Math.ceil(60 / secondStep) },
    (_, i) => i * secondStep
  );

  const onSecondSelect = (second: number) => {
    const now = new Date();
    const currentTime = timeValue ?? {};
    const newTime = { ...currentTime, second };

    if (newTime.hour === undefined) {
      newTime.hour = now.getHours();
    }

    if (newTime.minute === undefined) {
      newTime.minute = now.getMinutes();
    }

    const newValue = formatTimeValue(newTime, true);
    store.setState("value", newValue);
  };

  const now = new Date();
  const referenceSecond = timeValue?.second ?? now.getSeconds();

  const secondsContent = seconds.map((second) => (
    <TimePickerColumnItem
      format={format}
      key={second}
      onClick={() => onSecondSelect(second)}
      selected={referenceSecond === second}
      value={second}
    />
  ));

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: secondsContent,
        className: cn("flex flex-col gap-1 p-1", className),
      },
      secondProps
    ),
    render: render || undefined,
    state: {
      slot: "time-picker-second",
    },
  });

  if (render) {
    return element;
  }

  return (
    <TimePickerColumn
      data-slot="time-picker-second"
      {...secondProps}
      className={className}
    >
      {secondsContent}
    </TimePickerColumn>
  );
}

export function TimePickerPeriod(props: DivProps) {
  const { render, className, ...periodProps } = props;

  const { is12Hour, showSeconds } = useTimePickerContext(PERIOD_NAME);
  const store = useStoreContext(PERIOD_NAME);

  const value = useTimePicker((state) => state.value);
  const timeValue = parseTimeString(value);

  const onPeriodToggle = (period: Period) => {
    const now = new Date();
    const currentTime = timeValue ?? {};

    const currentHour =
      currentTime.hour === undefined ? now.getHours() : currentTime.hour;
    const currentDisplay = to12Hour(currentHour);
    const new24Hour = to24Hour(currentDisplay.hour, period);

    const newTime = { ...currentTime, hour: new24Hour };

    if (newTime.minute === undefined) {
      newTime.minute = now.getMinutes();
    }

    if (showSeconds && newTime.second === undefined) {
      newTime.second = now.getSeconds();
    }

    const newValue = formatTimeValue(newTime, showSeconds);
    store.setState("value", newValue);
  };

  const now = new Date();
  const referenceHour = timeValue?.hour ?? now.getHours();
  const currentPeriod = to12Hour(referenceHour).period;

  const periodsContent = PERIODS.map((period) => (
    <TimePickerColumnItem
      key={period}
      onClick={() => onPeriodToggle(period)}
      selected={currentPeriod === period}
      value={period}
    />
  ));

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: periodsContent,
        className: cn("flex flex-col gap-1 p-1", className),
      },
      periodProps
    ),
    render: render || undefined,
    state: {
      slot: "time-picker-period",
    },
  });

  if (!is12Hour) return null;

  if (render) {
    return element;
  }

  return (
    <TimePickerColumn
      data-slot="time-picker-period"
      {...periodProps}
      className={className}
    >
      {periodsContent}
    </TimePickerColumn>
  );
}
