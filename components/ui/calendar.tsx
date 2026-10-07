"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
} from "lucide-react";
import type { ChangeEvent, ComponentProps, ReactElement } from "react";
import { DayPicker, type DropdownProps } from "react-day-picker";

import { buttonVariants } from "~/ui/button";
import {
  triggerIcons,
  triggerIconsDim,
  triggerIconsStatic,
} from "~/ui/config/interaction";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";

import { cn } from "~/lib/cn";

function CalendarChevron({
  className,
  orientation,
  ...props
}: {
  className?: string;
  orientation?: "left" | "right" | "up" | "down";
}): ReactElement {
  if (orientation === "left") {
    return (
      <ChevronLeftIcon className={className} {...props} aria-hidden="true" />
    );
  }

  if (orientation === "right") {
    return (
      <ChevronRightIcon className={className} {...props} aria-hidden="true" />
    );
  }

  return (
    <ChevronsUpDownIcon className={className} {...props} aria-hidden="true" />
  );
}

function CalendarDropdown({
  value,
  onChange,
  options,
  "aria-label": ariaLabel,
}: DropdownProps): ReactElement {
  const stringValue = value === undefined ? undefined : String(value);
  const selected = options?.find((o) => String(o.value) === stringValue);

  return (
    <Select
      onValueChange={(next) => {
        onChange?.({
          target: { value: next },
        } as unknown as ChangeEvent<HTMLSelectElement>);
      }}
      value={stringValue}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className="w-auto min-w-20 gap-1 border-0 bg-transparent shadow-none before:hidden focus-visible:ring-0 data-pressed:bg-accent"
        size="sm"
      >
        <SelectValue>{selected?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options?.map((option) => (
          <SelectItem
            disabled={option.disabled}
            indicator="none"
            key={String(option.value)}
            value={String(option.value)}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const buttonClassNames = cn(
  // Layout & Size
  "relative flex size-(--cell-size) items-center justify-center",
  // Shape & Border
  "rounded-lg not-in-data-selected:hover:bg-accent",
  // Typography
  "text-base text-foreground",
  // Disabled state
  "disabled:disabled-state",
  // Child selectors
  triggerIcons,
  triggerIconsStatic,
  triggerIconsDim,
  // Responsive
  "sm:text-sm"
);

const navButtonClassNames = buttonVariants({ size: "sm", variant: "ghost" });

export type CalendarProps = ComponentProps<typeof DayPicker>;

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  components: userComponents,
  mode = "single",
  ...props
}: CalendarProps): ReactElement {
  const defaultClassNames = {
    button_next: navButtonClassNames,
    button_previous: navButtonClassNames,
    caption_label:
      "text-base sm:text-sm font-medium flex items-center gap-2 h-full",
    day: "size-(--cell-size) text-sm py-px",
    day_button: cn(
      buttonClassNames,
      // Shape & Border
      "in-[.range-middle]:rounded-none in-[.range-end:not(.range-start)]:rounded-s-none",
      "in-[.range-start:not(.range-end)]:rounded-e-none in-[.range-middle]:in-data-selected:bg-accent",
      "outline-none",
      // Typography
      "in-[.range-middle]:in-data-selected:text-foreground",
      // Transitions
      "in-[[data-selected]:not(.range-middle)]:transition-[color,background-color,border-radius,box-shadow]",
      // Focus state
      "focus-visible:z-1",
      "focus-visible:focus-ring",
      // Data variants
      "in-data-disabled:disabled-state in-data-selected:bg-primary",
      "in-data-disabled:text-muted-foreground/70 in-data-outside:text-muted-foreground/70",
      "in-data-selected:in-data-outside:text-primary-foreground",
      "in-data-selected:text-primary-foreground in-data-disabled:line-through"
    ),
    // Dropdown is rendered via CalendarDropdown (Base UI Select) — no wrapper styling needed
    dropdown: "",
    dropdown_root: "relative",
    dropdowns:
      "w-full flex items-center text-base sm:text-sm justify-center h-(--cell-size) gap-1 *:[span]:font-medium",
    hidden: "invisible",
    month: "w-full",
    month_caption:
      "relative mx-(--cell-size) px-1 mb-1 flex h-(--cell-size) items-center justify-center z-2",
    months: "relative flex flex-col sm:flex-row gap-2",
    nav: "absolute top-0 flex h-(--cell-size) w-full items-center justify-between z-1",
    outside:
      "text-muted-foreground data-selected:bg-accent/50 data-selected:text-muted-foreground",
    range_end: "range-end",
    range_middle: "range-middle",
    range_start: "range-start",
    today: cn(
      // Pseudo-elements
      "*:after:pointer-events-none *:after:absolute *:after:start-1/2 *:after:bottom-1 *:after:z-1",
      "*:after:size-0.75 *:after:-translate-x-1/2 *:after:rounded-full *:after:bg-primary",
      "[&[data-selected]:not(.range-middle)>*]:after:bg-background",
      "*:after:transition-colors [&[data-disabled]>*]:after:bg-foreground/30"
    ),
    week_number:
      "size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/70",
    weekday:
      "size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/70",
  };
  const mergedClassNames: typeof defaultClassNames = Object.keys(
    defaultClassNames
  ).reduce(
    (acc, key) => {
      const userClass = classNames?.[key as keyof typeof classNames];
      const baseClass =
        defaultClassNames[key as keyof typeof defaultClassNames];

      acc[key as keyof typeof defaultClassNames] = userClass
        ? cn(baseClass, userClass)
        : baseClass;

      return acc;
    },
    { ...defaultClassNames } as typeof defaultClassNames
  );

  const defaultComponents = {
    Chevron: CalendarChevron,
    Dropdown: CalendarDropdown,
  };

  const mergedComponents = {
    ...defaultComponents,
    ...userComponents,
  };

  const dayPickerProps = {
    className: cn(
      "w-fit [--cell-size:--spacing(10)] sm:[--cell-size:--spacing(9)]",
      className
    ),
    classNames: mergedClassNames,
    components: mergedComponents,
    "data-slot": "calendar",
    formatters: {
      formatMonthDropdown: (date: Date) =>
        date.toLocaleString("default", { month: "short" }),
    } as ComponentProps<typeof DayPicker>["formatters"],
    mode,
    showOutsideDays,
    ...props,
  };

  return (
    <DayPicker {...(dayPickerProps as ComponentProps<typeof DayPicker>)} />
  );
}
