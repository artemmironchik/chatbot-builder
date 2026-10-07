"use client";

import { Tabs as _TabsPrimitive } from "@base-ui/react/tabs";
import { cva } from "class-variance-authority";
import type { ReactElement } from "react";

import { triggerIcons, triggerIconsStatic } from "~/ui/config/interaction";

import { cn } from "~/lib/cn";

export type TabsVariant = "default" | "underline";

const tabsListVariants = cva(
  cn(
    "relative z-0 flex w-fit items-center justify-center gap-x-0.5 text-muted-foreground",
    "data-[orientation=vertical]:flex-col"
  ),
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        default: "rounded-lg bg-muted p-0.5 text-muted-foreground/70",
        underline:
          "data-[orientation=vertical]:px-1 data-[orientation=horizontal]:py-1 *:data-[slot=tabs-tab]:hover:bg-accent",
      },
    },
  }
);

const tabsIndicatorVariants = cva(
  cn(
    // Layout & Size
    "absolute bottom-0 left-0 h-(--active-tab-height) w-(--active-tab-width)",
    "translate-x-(--active-tab-left) -translate-y-(--active-tab-bottom)",
    // Transitions
    "transition-[width,translate] duration-200 ease-in-out"
  ),
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        default: "-z-1 rounded-md bg-background shadow-sm",
        underline:
          "z-10 bg-primary data-[orientation=horizontal]:h-0.5 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:-translate-x-px data-[orientation=horizontal]:translate-y-px",
      },
    },
  }
);

export function Tabs({
  className,
  ...props
}: _TabsPrimitive.Root.Props): ReactElement {
  return (
    <_TabsPrimitive.Root
      className={cn(
        "flex flex-col gap-2 data-[orientation=vertical]:flex-row",
        className
      )}
      data-slot="tabs"
      {...props}
    />
  );
}

export function TabsList({
  variant = "default",
  className,
  children,
  ...props
}: _TabsPrimitive.List.Props & {
  variant?: TabsVariant;
}): ReactElement {
  return (
    <_TabsPrimitive.List
      className={cn(tabsListVariants({ variant }), className)}
      data-slot="tabs-list"
      {...props}
    >
      {children}
      <_TabsPrimitive.Indicator
        className={tabsIndicatorVariants({ variant })}
        data-slot="tab-indicator"
      />
    </_TabsPrimitive.List>
  );
}

export function TabsTab({
  className,
  ...props
}: _TabsPrimitive.Tab.Props): ReactElement {
  return (
    <_TabsPrimitive.Tab
      className={cn(
        // Layout & Size
        "relative flex h-9 shrink-0 grow cursor-pointer items-center justify-center gap-1.5",
        "px-inset-2.5",
        // Shape & Border
        "rounded-md border border-transparent outline-none",
        // Typography
        "whitespace-nowrap font-medium text-base",
        // Transitions
        "transition-[color,background-color,box-shadow]",
        // Hover state
        "hover:text-muted-foreground",
        // Focus state
        "focus-visible:focus-ring",
        // Disabled state
        "data-disabled:disabled-state",
        // Data variants
        "data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start",
        "data-active:text-foreground",
        // Child selectors
        triggerIcons,
        triggerIconsStatic,
        // Responsive
        "sm:h-8 sm:text-sm",
        className
      )}
      data-slot="tabs-tab"
      {...props}
    />
  );
}

export function TabsPanel({
  className,
  ...props
}: _TabsPrimitive.Panel.Props): ReactElement {
  return (
    <_TabsPrimitive.Panel
      className={cn("flex-1 outline-none", className)}
      data-slot="tabs-content"
      {...props}
    />
  );
}

export const TabsContent = TabsPanel;
export const TabsTrigger = TabsTab;
export const TabsPrimitive = _TabsPrimitive;
