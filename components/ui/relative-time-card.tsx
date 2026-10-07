"use client";

import { cva, type VariantProps } from "class-variance-authority";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useState,
} from "react";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "~/ui/hover-card";

import { cn } from "~/lib/cn";

function pluralize(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

const triggerFormatterCache = new Map<string, Intl.DateTimeFormat>();
function getTriggerFormatter(locale: string): Intl.DateTimeFormat {
  let cached = triggerFormatterCache.get(locale);
  if (!cached) {
    cached = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      month: "short",
      year: "numeric",
    });
    triggerFormatterCache.set(locale, cached);
  }
  return cached;
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const isInFuture = diff < 0;
  const absDiff = Math.abs(diff);

  const seconds = Math.floor(absDiff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 5) return "just now";

  if (isInFuture) {
    if (seconds < 60) return `in ${pluralize(seconds, "second")}`;
    if (minutes < 60) return `in ${pluralize(minutes, "minute")}`;
    if (hours < 24) return `in ${pluralize(hours, "hour")}`;
    if (days < 7) return `in ${pluralize(days, "day")}`;
    return date.toLocaleDateString();
  }

  if (seconds < 60) return `${pluralize(seconds, "second")} ago`;
  if (minutes < 60)
    return `${pluralize(minutes, "minute")} ${pluralize(seconds % 60, "second")} ago`;
  if (hours < 24) return `${pluralize(hours, "hour")} ago`;
  if (days < 7) return `${pluralize(days, "day")} ago`;
  return date.toLocaleDateString();
}

interface TimezoneCardProps extends ComponentProps<"div"> {
  date: Date;
  timezone?: string;
}

function TimezoneCard(props: TimezoneCardProps) {
  const { date, timezone, ...cardProps } = props;

  const locale = Intl.DateTimeFormat().resolvedOptions().locale;

  const timezoneName =
    timezone ??
    new Intl.DateTimeFormat(locale, { timeZoneName: "shortOffset" })
      .formatToParts(date)
      .find((part) => part.type === "timeZoneName")?.value;

  const formattedDate = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    timeZone: timezone,
    year: "numeric",
  }).format(date);
  const formattedTime = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    hour12: true,
    minute: "2-digit",
    second: "2-digit",
    timeZone: timezone,
  }).format(date);

  return (
    <div
      aria-label={`Time in ${timezoneName}: ${formattedDate} ${formattedTime}`}
      role="region"
      {...cardProps}
      className="flex items-center justify-between gap-2 text-muted-foreground text-sm"
    >
      <span className="w-fit rounded bg-accent px-1 font-medium text-xs">
        {timezoneName}
      </span>
      <div className="flex items-center gap-2">
        <time dateTime={date.toISOString()}>{formattedDate}</time>
        <time className="tabular-nums" dateTime={date.toISOString()}>
          {formattedTime}
        </time>
      </div>
    </div>
  );
}

const triggerVariants = cva(
  cn(
    "inline-flex w-fit items-center justify-center text-foreground/70 text-sm transition-colors hover:text-foreground/90",
    "focus-visible:focus-ring"
  ),
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "",
        ghost: "hover:underline",
        muted: "text-foreground/50 hover:text-foreground/70",
      },
    },
  }
);

interface RelativeTimeCardProps
  extends ComponentProps<typeof HoverCard>,
    ComponentProps<typeof HoverCardTrigger>,
    Pick<
      ComponentProps<typeof HoverCardContent>,
      "align" | "side" | "alignOffset" | "sideOffset"
    >,
    VariantProps<typeof triggerVariants> {
  children?: ReactNode;
  className?: string;
  date: Date | string | number;
  timezones?: string[];
  updateInterval?: number;
}

export function RelativeTimeCard(props: RelativeTimeCardProps) {
  const {
    date: dateProp,
    variant,
    timezones = ["UTC"],
    open,
    defaultOpen,
    onOpenChange,
    delay = 500,
    closeDelay = 300,
    align,
    side,
    alignOffset,
    sideOffset,
    updateInterval = 1000,
    render,
    children,
    className,
    ...triggerProps
  } = props;

  const date = dateProp instanceof Date ? dateProp : new Date(dateProp);

  const locale = Intl.DateTimeFormat().resolvedOptions().locale;

  const [formattedTime, setFormattedTime] = useState<string>(() =>
    date.toLocaleDateString()
  );

  useEffect(() => {
    setFormattedTime(formatRelativeTime(date));
    const timer = setInterval(() => {
      setFormattedTime(formatRelativeTime(date));
    }, updateInterval);

    return () => clearInterval(timer);
  }, [date, updateInterval]);

  return (
    <HoverCard
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      open={open}
    >
      <HoverCardTrigger
        {...triggerProps}
        className={cn(triggerVariants({ className, variant }))}
        closeDelay={closeDelay}
        delay={delay}
        render={render ?? <button type="button" />}
      >
        {children ?? (
          <time dateTime={date.toISOString()} suppressHydrationWarning>
            {getTriggerFormatter(locale).format(date)}
          </time>
        )}
      </HoverCardTrigger>
      <HoverCardContent
        align={align}
        alignOffset={alignOffset}
        className="flex w-full max-w-105 flex-col gap-2 p-3"
        side={side}
        sideOffset={sideOffset}
      >
        <time
          className="text-muted-foreground text-sm"
          dateTime={date.toISOString()}
        >
          {formattedTime}
        </time>
        <div className="flex flex-col gap-1" role="list">
          {timezones.map((timezone) => (
            <TimezoneCard
              date={date}
              key={timezone}
              role="listitem"
              timezone={timezone}
            />
          ))}
          <TimezoneCard date={date} role="listitem" />
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
