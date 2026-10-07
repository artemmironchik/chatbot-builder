"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Menubar as _MenubarPrimitive } from "@base-ui/react/menubar";
import type { ComponentProps, ReactElement } from "react";

import { menuLabel } from "~/ui/config/menu";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";

import { cn } from "~/lib/cn";

export function Menubar({
  className,
  ...props
}: _MenubarPrimitive.Props): ReactElement {
  return (
    <_MenubarPrimitive
      className={cn(
        // Layout & Size
        "flex h-10 items-center gap-0.5 p-1",
        // Shape & Border
        "rounded-lg border bg-background",
        // Responsive
        "sm:h-9 sm:p-inset-1",
        className
      )}
      data-slot="menubar"
      {...props}
    />
  );
}

export function MenubarMenu(props: MenuPrimitive.Root.Props): ReactElement {
  return <DropdownMenu data-slot="menubar-menu" {...props} />;
}

export function MenubarGroup(props: MenuPrimitive.Group.Props): ReactElement {
  return <DropdownMenuGroup data-slot="menubar-group" {...props} />;
}

export function MenubarPortal(props: MenuPrimitive.Portal.Props): ReactElement {
  return <DropdownMenuPortal data-slot="menubar-portal" {...props} />;
}

export function MenubarTrigger({
  className,
  children,
  ...props
}: MenuPrimitive.Trigger.Props): ReactElement {
  return (
    <DropdownMenuTrigger
      className={cn(
        // Layout & Size
        "flex select-none items-center px-2.5 py-1",
        // Shape & Border
        "rounded-sm outline-none",
        // Typography
        "font-medium text-base text-foreground",
        // Hover state
        "hover:bg-accent hover:text-accent-foreground",
        // Expanded state
        "aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        // Focus state
        "focus-visible:focus-ring",
        // Responsive
        "sm:px-1.5 sm:py-0.5 sm:text-sm",
        className
      )}
      data-slot="menubar-trigger"
      {...props}
    >
      {children}
    </DropdownMenuTrigger>
  );
}

export function MenubarPopup({
  className,
  align = "start",
  alignOffset = -4,
  sideOffset = 8,
  ...props
}: MenuPrimitive.Popup.Props & {
  align?: MenuPrimitive.Positioner.Props["align"];
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"];
  side?: MenuPrimitive.Positioner.Props["side"];
  anchor?: MenuPrimitive.Positioner.Props["anchor"];
  portalProps?: MenuPrimitive.Portal.Props;
}): ReactElement {
  return (
    <DropdownMenuContent
      align={align}
      alignOffset={alignOffset}
      className={className}
      data-slot="menubar-popup"
      sideOffset={sideOffset}
      {...props}
    />
  );
}

export function MenubarItem({
  className,
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: "default" | "destructive";
}): ReactElement {
  return (
    <DropdownMenuItem
      className={cn("group/menubar-item", className)}
      data-slot="menubar-item"
      {...props}
    />
  );
}

export function MenubarCheckboxItem({
  className,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  variant?: "default" | "switch";
}): ReactElement {
  return (
    <DropdownMenuCheckboxItem
      className={className}
      data-slot="menubar-checkbox-item"
      {...props}
    />
  );
}

export function MenubarRadioGroup(
  props: MenuPrimitive.RadioGroup.Props
): ReactElement {
  return <DropdownMenuRadioGroup data-slot="menubar-radio-group" {...props} />;
}

export function MenubarRadioItem({
  className,
  ...props
}: MenuPrimitive.RadioItem.Props): ReactElement {
  return (
    <DropdownMenuRadioItem
      className={className}
      data-slot="menubar-radio-item"
      {...props}
    />
  );
}

export function MenubarLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}): ReactElement {
  return (
    <MenuPrimitive.GroupLabel
      className={cn(menuLabel, className)}
      data-inset={inset}
      data-slot="menubar-label"
      {...props}
    />
  );
}

export function MenubarSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props): ReactElement {
  return (
    <DropdownMenuSeparator
      className={className}
      data-slot="menubar-separator"
      {...props}
    />
  );
}

export function MenubarShortcut({
  className,
  ...props
}: ComponentProps<"kbd">): ReactElement {
  return (
    <DropdownMenuShortcut
      className={cn(
        "group-data-highlighted/menubar-item:text-accent-foreground",
        className
      )}
      data-slot="menubar-shortcut"
      {...props}
    />
  );
}

export function MenubarSub(
  props: MenuPrimitive.SubmenuRoot.Props
): ReactElement {
  return <DropdownMenuSub data-slot="menubar-sub" {...props} />;
}

export function MenubarSubTrigger({
  className,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}): ReactElement {
  return (
    <DropdownMenuSubTrigger
      className={className}
      data-slot="menubar-sub-trigger"
      {...props}
    />
  );
}

export function MenubarSubPopup({
  className,
  ...props
}: MenuPrimitive.Popup.Props & {
  align?: MenuPrimitive.Positioner.Props["align"];
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"];
}): ReactElement {
  return (
    <DropdownMenuSubContent
      className={className}
      data-slot="menubar-sub-popup"
      {...props}
    />
  );
}

export const MenubarContent = MenubarPopup;
export const MenubarPrimitive = _MenubarPrimitive;
