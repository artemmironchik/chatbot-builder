import type { ComponentProps, ReactElement } from "react";

import { cn } from "~/lib/cn";

export function MessageGroup({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn("flex min-w-0 flex-col gap-2", className)}
      data-slot="message-group"
      {...props}
    />
  );
}

export function Message({
  align = "start",
  className,
  ...props
}: ComponentProps<"div"> & { align?: "start" | "end" }): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "group/message relative flex w-full min-w-0 gap-2",
        // Typography
        "text-sm",
        // State
        "data-[align=end]:flex-row-reverse",
        className
      )}
      data-align={align}
      data-slot="message"
      {...props}
    />
  );
}

// Deliberately a bare slot, NOT a wrapper around `~/ui/avatars` — the consumer
// decides what goes inside (Avatar, an icon, initials, a brand mark). Wrapping
// Avatar here would force an image/fallback API onto non-avatar content.
export function MessageAvatar({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex w-fit min-w-8 shrink-0 items-center justify-center self-end",
        // Shape & Border
        "overflow-hidden rounded-full bg-muted",
        // State
        "group-has-data-[slot=message-footer]/message:-translate-y-8",
        className
      )}
      data-slot="message-avatar"
      {...props}
    />
  );
}

export function MessageContent({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "wrap-break-word flex w-full min-w-0 flex-col gap-2.5",
        // State
        "group-data-[align=end]/message:*:data-slot:self-end",
        // Compound selectors — `BubbleReactions` is absolutely positioned and
        // hangs 3/4 below the bubble, so a following sibling (footer, another
        // bubble) needs extra clearance or the pill lands on top of it.
        "[&>[data-slot=bubble]:has([data-slot=bubble-reactions]):not(:last-child)]:mb-4",
        className
      )}
      data-slot="message-content"
      {...props}
    />
  );
}

export function MessageHeader({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex min-w-0 max-w-full items-center px-3",
        // Typography
        "font-medium text-muted-foreground text-xs",
        // State
        "group-has-data-[variant=ghost]/message:px-0",
        className
      )}
      data-slot="message-header"
      {...props}
    />
  );
}

export function MessageFooter({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex min-w-0 max-w-full items-center px-3",
        // Typography
        "font-medium text-muted-foreground text-xs",
        // State
        "group-has-data-[variant=ghost]/message:px-0",
        "group-data-[align=end]/message:justify-end",
        className
      )}
      data-slot="message-footer"
      {...props}
    />
  );
}
