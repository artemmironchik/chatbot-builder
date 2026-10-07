import type { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, RefObject } from "react";

export const ROOT_NAME = "TimePicker";
export const LABEL_NAME = "TimePickerLabel";
export const INPUT_GROUP_NAME = "TimePickerInputGroup";
export const INPUT_NAME = "TimePickerInput";
export const TRIGGER_NAME = "TimePickerTrigger";
export const CONTENT_NAME = "TimePickerContent";
export const COLUMN_NAME = "TimePickerColumn";
export const COLUMN_ITEM_NAME = "TimePickerColumnItem";
export const HOUR_NAME = "TimePickerHour";
export const MINUTE_NAME = "TimePickerMinute";
export const SECOND_NAME = "TimePickerSecond";
export const PERIOD_NAME = "TimePickerPeriod";
export const CLEAR_NAME = "TimePickerClear";

export const DEFAULT_STEP = 1;
export const DEFAULT_SEGMENT_PLACEHOLDER = "--";
export const DEFAULT_LOCALE = undefined;
export const SEGMENTS: Segment[] = ["hour", "minute", "second", "period"];
export const PERIODS = ["AM", "PM"] as const;
export const SEGMENT_ARIA_LABEL: Record<Segment, string> = {
  hour: "Hour",
  minute: "Minute",
  period: "AM/PM",
  second: "Second",
};

export type Segment = "hour" | "minute" | "second" | "period";
export type SegmentFormat = "numeric" | "2-digit";
export type Period = (typeof PERIODS)[number];

export interface DivProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export interface ButtonProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {}

export type InputGroupElement = HTMLDivElement;
export type InputElement = HTMLInputElement;
export type TriggerElement = HTMLButtonElement;
export type ColumnElement = HTMLDivElement;
export type ColumnItemElement = HTMLButtonElement;

export interface TimeValue {
  hour?: number;
  minute?: number;
  period?: Period;
  second?: number;
}

export interface ItemData {
  ref: RefObject<ColumnItemElement | null>;
  selected: boolean;
  value: number | string;
}

export interface ColumnData {
  getItems: () => ItemData[];
  getSelectedItemRef: () => RefObject<ColumnItemElement | null> | null;
  id: string;
  ref: RefObject<ColumnElement | null>;
}

export type SegmentPlaceholder =
  | string
  | {
      hour?: string;
      minute?: string;
      second?: string;
      period?: string;
    };

export function focusFirst(
  candidates: RefObject<ColumnItemElement | null>[],
  preventScroll = false
) {
  const PREVIOUSLY_FOCUSED_ELEMENT = document.activeElement;
  for (const candidateRef of candidates) {
    const candidate = candidateRef.current;
    if (!candidate) continue;
    if (candidate === PREVIOUSLY_FOCUSED_ELEMENT) return;
    candidate.focus({ preventScroll });
    if (document.activeElement !== PREVIOUSLY_FOCUSED_ELEMENT) return;
  }
}

export function sortNodes<T extends { ref: RefObject<Element | null> }>(
  items: T[]
): T[] {
  return items.sort((a, b) => {
    const elementA = a.ref.current;
    const elementB = b.ref.current;
    if (!(elementA && elementB)) return 0;
    const position = elementA.compareDocumentPosition(elementB);
    if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
      return -1;
    }
    if (position & Node.DOCUMENT_POSITION_PRECEDING) {
      return 1;
    }
    return 0;
  });
}

export function getIs12Hour(locale?: string): boolean {
  const testDate = new Date(2000, 0, 1, 13, 0, 0);
  const formatted = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
  }).format(testDate);

  return /am|pm/i.test(formatted) || !formatted.includes("13");
}

export function parseTimeString(
  timeString: string | undefined
): TimeValue | null {
  if (!timeString) return null;

  const parts = timeString.split(":");
  if (parts.length < 2) return null;

  const result: TimeValue = {};

  if (parts[0] && parts[0] !== DEFAULT_SEGMENT_PLACEHOLDER) {
    const hour = Number.parseInt(parts[0], 10);
    if (!Number.isNaN(hour) && hour >= 0 && hour <= 23) {
      result.hour = hour;
    }
  }

  if (parts[1] && parts[1] !== DEFAULT_SEGMENT_PLACEHOLDER) {
    const minute = Number.parseInt(parts[1], 10);
    if (!Number.isNaN(minute) && minute >= 0 && minute <= 59) {
      result.minute = minute;
    }
  }

  if (parts[2] && parts[2] !== DEFAULT_SEGMENT_PLACEHOLDER) {
    const second = Number.parseInt(parts[2], 10);
    if (!Number.isNaN(second) && second >= 0 && second <= 59) {
      result.second = second;
    }
  }
  if (
    result.hour === undefined &&
    result.minute === undefined &&
    result.second === undefined
  ) {
    return null;
  }

  return result;
}

export function formatTimeValue(
  value: TimeValue,
  showSeconds: boolean
): string {
  const hourStr =
    value.hour === undefined
      ? DEFAULT_SEGMENT_PLACEHOLDER
      : value.hour.toString().padStart(2, "0");
  const minuteStr =
    value.minute === undefined
      ? DEFAULT_SEGMENT_PLACEHOLDER
      : value.minute.toString().padStart(2, "0");
  const secondStr =
    value.second === undefined
      ? DEFAULT_SEGMENT_PLACEHOLDER
      : value.second.toString().padStart(2, "0");

  if (showSeconds) {
    return `${hourStr}:${minuteStr}:${secondStr}`;
  }
  return `${hourStr}:${minuteStr}`;
}

export function to12Hour(hour24: number): { hour: number; period: Period } {
  const period: Period = hour24 >= 12 ? "PM" : "AM";
  const hour = hour24 % 12 || 12;
  return { hour, period };
}

export function to24Hour(hour12: number, period: Period): number {
  if (hour12 === 12) {
    return period === "PM" ? 12 : 0;
  }
  return period === "PM" ? hour12 + 12 : hour12;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
