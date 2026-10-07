"use client";

import type { ComponentProps, ReactElement } from "react";

import { useHotkeyLabel } from "~/hooks/use-hotkey-label";

import { cn } from "~/lib/cn";

export function Kbd({
  className,
  ...props
}: ComponentProps<"kbd">): ReactElement {
  return (
    <kbd
      className={cn(
        // Layout & Size
        "pointer-events-none inline-flex h-5 min-w-5 select-none items-center justify-center gap-1 px-1",
        // Shape & Border
        "rounded bg-muted",
        // Typography
        "font-medium font-sans text-muted-foreground text-xs",
        // Tooltip context
        "in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background",
        // Child selectors
        "[&_svg:not([class*='size-'])]:size-3",
        className
      )}
      data-slot="kbd"
      {...props}
    />
  );
}

export function KbdGroup({
  className,
  ...props
}: ComponentProps<"kbd">): ReactElement {
  return (
    <kbd
      className={cn("inline-flex items-center gap-1", className)}
      data-slot="kbd-group"
      {...props}
    />
  );
}

export function KbdHotkey({
  hotkey,
  ...props
}: Omit<ComponentProps<"kbd">, "children"> & {
  hotkey: string;
}): ReactElement | null {
  const label = useHotkeyLabel(hotkey);
  if (!label) return null;
  return <Kbd {...props}>{label}</Kbd>;
}
