"use client";

import { NavigationMenu as _NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { cva } from "class-variance-authority";
import { ChevronDownIcon } from "lucide-react";
import type { ComponentPropsWithRef, ReactElement } from "react";

import { triggerIcons } from "~/ui/config/interaction";

import { cn } from "~/lib/cn";

export function NavigationMenu({
  align = "start",
  className,
  children,
  ...props
}: _NavigationMenuPrimitive.Root.Props &
  Pick<_NavigationMenuPrimitive.Positioner.Props, "align">): ReactElement {
  return (
    <_NavigationMenuPrimitive.Root
      className={cn(
        // Layout & Size
        "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
        className
      )}
      data-slot="navigation-menu"
      {...props}
    >
      {children}
      <NavigationMenuPositioner align={align} />
    </_NavigationMenuPrimitive.Root>
  );
}

export function NavigationMenuList({
  className,
  ...props
}: ComponentPropsWithRef<typeof _NavigationMenuPrimitive.List>): ReactElement {
  return (
    <_NavigationMenuPrimitive.List
      className={cn(
        // Layout & Size
        "group flex flex-1 list-none items-center justify-center gap-0",
        className
      )}
      data-slot="navigation-menu-list"
      {...props}
    />
  );
}

export function NavigationMenuItem({
  className,
  ...props
}: ComponentPropsWithRef<typeof _NavigationMenuPrimitive.Item>): ReactElement {
  return (
    <_NavigationMenuPrimitive.Item
      className={cn("relative", className)}
      data-slot="navigation-menu-item"
      {...props}
    />
  );
}

export const navigationMenuTriggerStyle = cva(
  cn(
    // Layout & Size
    "group/navigation-menu-trigger inline-flex h-10 w-max items-center justify-center px-3 py-2",
    // Shape & Border
    "rounded-lg outline-none",
    // Typography
    "font-medium text-base text-foreground",
    // Transitions
    "transition-[background-color,box-shadow]",
    // Hover state
    "hover:bg-accent hover:text-accent-foreground",
    // Focus state
    "focus-visible:focus-ring",
    // Disabled state
    "disabled:disabled-state",
    // Data variants
    "data-open:bg-accent/50 data-popup-open:bg-accent/50",
    "data-open:focus:bg-accent data-open:hover:bg-accent",
    "data-popup-open:hover:bg-accent",
    // Responsive
    "sm:h-9 sm:px-2.5 sm:py-1.5 sm:text-sm"
  )
);

export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: _NavigationMenuPrimitive.Trigger.Props): ReactElement {
  return (
    <_NavigationMenuPrimitive.Trigger
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      data-slot="navigation-menu-trigger"
      {...props}
    >
      {children}{" "}
      <ChevronDownIcon
        aria-hidden="true"
        className="relative top-px ml-1 size-3.5 opacity-80 transition duration-300 group-data-open/navigation-menu-trigger:rotate-180 group-data-popup-open/navigation-menu-trigger:rotate-180 sm:size-3"
      />
    </_NavigationMenuPrimitive.Trigger>
  );
}

export function NavigationMenuContent({
  className,
  ...props
}: _NavigationMenuPrimitive.Content.Props): ReactElement {
  return (
    <_NavigationMenuPrimitive.Content
      className={cn(
        // Layout & Size
        "h-full w-auto p-1",
        // Transitions
        "transition-[opacity,transform,translate] duration-300",
        "ease-[cubic-bezier(0.22,1,0.36,1)]",
        // Motion animations
        "data-[motion=from-end]:slide-in-from-right-52 data-[motion=from-start]:slide-in-from-left-52",
        "data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52",
        "data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out",
        "data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out",
        // Activation direction
        "data-ending-style:data-activation-direction=left:translate-x-[50%]",
        "data-ending-style:data-activation-direction=right:translate-x-[-50%]",
        "data-starting-style:data-activation-direction=left:translate-x-[-50%]",
        "data-starting-style:data-activation-direction=right:translate-x-[50%]",
        "data-ending-style:opacity-0 data-starting-style:opacity-0",
        // Child selectors
        "**:data-[slot=navigation-menu-link]:outline-hidden",
        "**:data-[slot=navigation-menu-link]:focus-visible:ring-0",
        // No-viewport fallback
        "group-data-[viewport=false]/navigation-menu:rounded-lg",
        "group-data-[viewport=false]/navigation-menu:border",
        "group-data-[viewport=false]/navigation-menu:bg-popover",
        "group-data-[viewport=false]/navigation-menu:text-popover-foreground",
        "group-data-[viewport=false]/navigation-menu:shadow-lg",
        "group-data-[viewport=false]/navigation-menu:duration-300",
        "group-data-[viewport=false]/navigation-menu:data-open:fade-in-0",
        "group-data-[viewport=false]/navigation-menu:data-open:zoom-in-95",
        "group-data-[viewport=false]/navigation-menu:data-closed:fade-out-0",
        "group-data-[viewport=false]/navigation-menu:data-closed:zoom-out-95",
        "group-data-[viewport=false]/navigation-menu:data-closed:animate-out",
        "group-data-[viewport=false]/navigation-menu:data-open:animate-in",
        className
      )}
      data-slot="navigation-menu-content"
      {...props}
    />
  );
}

export function NavigationMenuPositioner({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  ...props
}: _NavigationMenuPrimitive.Positioner.Props): ReactElement {
  return (
    <_NavigationMenuPrimitive.Portal>
      <_NavigationMenuPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        className={cn(
          // Layout & Size
          "isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)",
          // Transitions
          "transition-[top,left,right,bottom] duration-300",
          "ease-[cubic-bezier(0.22,1,0.36,1)]",
          "data-instant:transition-none",
          // Pseudo-elements
          "data-[side=bottom]:before:-top-2.5 data-[side=bottom]:before:right-0",
          "data-[side=bottom]:before:left-0",
          className
        )}
        side={side}
        sideOffset={sideOffset}
        {...props}
      >
        <_NavigationMenuPrimitive.Popup
          className={cn(
            // Layout & Size
            "relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin)",
            // Shape & Border
            "rounded-lg border bg-popover outline-none",
            // Typography
            "text-popover-foreground",
            // Shadow
            "shadow-lg",
            // Pseudo-elements
            "before:pointer-events-none before:absolute before:inset-0",
            "surface-glow before:rounded-inset-lg",
            // Theme variants
            "not-dark:bg-clip-padding",
            // Transitions
            "transition-[opacity,transform,width,height,scale,translate]",
            "duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "data-ending-style:scale-90 data-starting-style:scale-90",
            "data-ending-style:opacity-0 data-starting-style:opacity-0",
            "data-ending-style:duration-200"
          )}
        >
          <_NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden" />
        </_NavigationMenuPrimitive.Popup>
      </_NavigationMenuPrimitive.Positioner>
    </_NavigationMenuPrimitive.Portal>
  );
}

export function NavigationMenuLink({
  className,
  ...props
}: _NavigationMenuPrimitive.Link.Props): ReactElement {
  return (
    <_NavigationMenuPrimitive.Link
      className={cn(
        // Layout & Size
        "flex items-center gap-2 p-2.5",
        // Shape & Border
        "in-data-[slot=navigation-menu-content]:rounded-md rounded-lg outline-none",
        // Typography
        "text-base text-foreground",
        // Transitions
        "transition-[background-color,box-shadow]",
        // Hover state
        "hover:bg-accent hover:text-accent-foreground",
        // Focus state
        "focus-visible:focus-ring",
        // Data variants
        "data-active:bg-accent/50 data-active:focus:bg-accent data-active:hover:bg-accent",
        // Child selectors
        triggerIcons,
        // Responsive
        "sm:p-2 sm:text-sm",
        className
      )}
      data-slot="navigation-menu-link"
      {...props}
    />
  );
}

export function NavigationMenuIndicator({
  className,
  ...props
}: ComponentPropsWithRef<typeof _NavigationMenuPrimitive.Icon>): ReactElement {
  return (
    <_NavigationMenuPrimitive.Icon
      className={cn(
        // Layout & Size
        "top-full z-1 flex h-1.5 items-end justify-center overflow-hidden",
        // Transitions
        "data-[state=hidden]:fade-out data-[state=visible]:fade-in",
        "data-[state=hidden]:animate-out data-[state=visible]:animate-in",
        className
      )}
      data-slot="navigation-menu-indicator"
      {...props}
    >
      <div className="relative top-2/3 size-2 rotate-45 rounded-tl-sm bg-border shadow-md" />
    </_NavigationMenuPrimitive.Icon>
  );
}
export const NavigationMenuPrimitive = _NavigationMenuPrimitive;
