"use client";

import { ContextMenu as _ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { ChevronRightIcon } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactElement,
  useContext,
} from "react";

import {
  ListCheckIcon,
  listItemContent,
  listItemMarker,
  listSeparator,
} from "~/ui/config/list";
import {
  checkableItemVariants,
  type MenuIndicator,
  MenuThumbSpan,
  menuItem,
  menuLabel,
  menuPopup,
  menuShortcut,
  menuSubTrigger,
  menuSwitchIndicator,
} from "~/ui/config/menu";
import {
  popoverAnimation,
  popoverPopup,
  popoverPositioner,
} from "~/ui/config/popover";

import { cn } from "~/lib/cn";

export type ContextMenuIndicator = MenuIndicator;
type RadioIndicator = Exclude<ContextMenuIndicator, "switch" | "start-box">;

export const ContextMenuContext =
  createContext<ContextMenuIndicator>("start-box");

export const ContextMenu: typeof _ContextMenuPrimitive.Root =
  _ContextMenuPrimitive.Root;

export const ContextMenuPortal: typeof _ContextMenuPrimitive.Portal =
  _ContextMenuPrimitive.Portal;

export function ContextMenuTrigger({
  className,
  children,
  ...props
}: _ContextMenuPrimitive.Trigger.Props): ReactElement {
  return (
    <_ContextMenuPrimitive.Trigger
      className={className}
      data-slot="context-menu-trigger"
      {...props}
    >
      {children}
    </_ContextMenuPrimitive.Trigger>
  );
}

export function ContextMenuContent({
  children,
  className,
  indicator,
  sideOffset = 4,
  align = "start", // "start" (not "center") because the menu opens at cursor, not centered on a trigger
  alignOffset,
  side = "bottom",
  portalProps,
  ...props
}: _ContextMenuPrimitive.Popup.Props & {
  indicator?: ContextMenuIndicator;
  align?: _ContextMenuPrimitive.Positioner.Props["align"];
  sideOffset?: _ContextMenuPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: _ContextMenuPrimitive.Positioner.Props["alignOffset"];
  side?: _ContextMenuPrimitive.Positioner.Props["side"];
  portalProps?: _ContextMenuPrimitive.Portal.Props;
}): ReactElement {
  return (
    <ContextMenuPortal {...portalProps}>
      <_ContextMenuPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        className={cn(popoverPositioner, "z-50")}
        data-slot="context-menu-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <_ContextMenuPrimitive.Popup
          className={cn(
            cn(popoverPopup, popoverAnimation, menuPopup),
            className
          )}
          data-slot="context-menu-popup"
          {...props}
        >
          <ContextMenuContext.Provider value={indicator ?? "start-box"}>
            {children}
          </ContextMenuContext.Provider>
        </_ContextMenuPrimitive.Popup>
      </_ContextMenuPrimitive.Positioner>
    </ContextMenuPortal>
  );
}

export function ContextMenuGroup(
  props: _ContextMenuPrimitive.Group.Props
): ReactElement {
  return (
    <_ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
  );
}

export function ContextMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: _ContextMenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: "default" | "destructive" | "muted";
}): ReactElement {
  return (
    <_ContextMenuPrimitive.Item
      className={cn(menuItem, className)}
      data-inset={inset}
      data-slot="context-menu-item"
      data-variant={variant}
      {...props}
    />
  );
}

// ============================================================
// Checkable items (CheckboxItem + RadioItem share the same CVA)
// ============================================================

function ContextMenuSwitchThumb(): ReactElement {
  return (
    <_ContextMenuPrimitive.CheckboxItemIndicator
      className={menuSwitchIndicator}
      keepMounted
    >
      <MenuThumbSpan />
    </_ContextMenuPrimitive.CheckboxItemIndicator>
  );
}

export function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  indicator: indicatorProp,
  ...props
}: _ContextMenuPrimitive.CheckboxItem.Props & {
  /**
   * - `start`     — reserved space on the left, check appears when checked
   * - `start-box` (default) — always-visible box on the left, fills with primary when checked
   * - `end`       — check icon on the right
   * - `none`      — no indicator; bg + color signal checked state
   * - `switch`    — toggle switch on the right
   */
  indicator?: ContextMenuIndicator;
}): ReactElement {
  const ctxIndicator = useContext(ContextMenuContext);
  const indicator = indicatorProp ?? ctxIndicator;
  return (
    <_ContextMenuPrimitive.CheckboxItem
      checked={checked}
      className={cn(checkableItemVariants({ indicator }), className)}
      data-slot="context-menu-checkbox-item"
      {...props}
    >
      {indicator === "none" && children}

      {indicator === "start" && (
        <>
          <_ContextMenuPrimitive.CheckboxItemIndicator className="col-start-1 -ms-0.5">
            <ListCheckIcon />
          </_ContextMenuPrimitive.CheckboxItemIndicator>
          <span className={cn("col-start-2", listItemContent)}>{children}</span>
        </>
      )}

      {indicator === "start-box" && (
        <>
          <span className={cn("col-start-1", listItemMarker)}>
            <ListCheckIcon className="size-4 text-current" />
          </span>
          <span className={cn("col-start-2", listItemContent)}>{children}</span>
        </>
      )}

      {indicator === "end" && (
        <>
          <span className={cn("col-start-1", listItemContent)}>{children}</span>
          <_ContextMenuPrimitive.CheckboxItemIndicator className="col-start-2 -me-0.5">
            <ListCheckIcon />
          </_ContextMenuPrimitive.CheckboxItemIndicator>
        </>
      )}

      {indicator === "switch" && (
        <>
          <span className={cn("col-start-1", listItemContent)}>{children}</span>
          <ContextMenuSwitchThumb />
        </>
      )}
    </_ContextMenuPrimitive.CheckboxItem>
  );
}

export function ContextMenuRadioGroup(
  props: _ContextMenuPrimitive.RadioGroup.Props
): ReactElement {
  return (
    <_ContextMenuPrimitive.RadioGroup
      data-slot="context-menu-radio-group"
      {...props}
    />
  );
}

export function ContextMenuRadioItem({
  className,
  children,
  indicator: indicatorProp,
  ...props
}: _ContextMenuPrimitive.RadioItem.Props & {
  indicator?: RadioIndicator;
}): ReactElement {
  const ctxIndicator = useContext(ContextMenuContext);
  const resolved = indicatorProp ?? ctxIndicator;
  // Radio items don't support "switch" or "start-box"; fall back to "start".
  const indicator: RadioIndicator =
    resolved === "switch" || resolved === "start-box" ? "start" : resolved;
  return (
    <_ContextMenuPrimitive.RadioItem
      className={cn(checkableItemVariants({ indicator }), className)}
      data-slot="context-menu-radio-item"
      {...props}
    >
      {indicator === "none" && children}

      {indicator === "start" && (
        <>
          <_ContextMenuPrimitive.RadioItemIndicator className="col-start-1 -ms-0.5">
            <ListCheckIcon />
          </_ContextMenuPrimitive.RadioItemIndicator>
          <span className={cn("col-start-2", listItemContent)}>{children}</span>
        </>
      )}

      {indicator === "end" && (
        <>
          <span className={cn("col-start-1", listItemContent)}>{children}</span>
          <_ContextMenuPrimitive.RadioItemIndicator className="col-start-2 -me-0.5">
            <ListCheckIcon />
          </_ContextMenuPrimitive.RadioItemIndicator>
        </>
      )}
    </_ContextMenuPrimitive.RadioItem>
  );
}

export function ContextMenuLabel({
  className,
  inset,
  ...props
}: _ContextMenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}): ReactElement {
  return (
    <_ContextMenuPrimitive.GroupLabel
      className={cn(menuLabel, className)}
      data-inset={inset}
      data-slot="context-menu-label"
      {...props}
    />
  );
}

export function ContextMenuSeparator({
  className,
  ...props
}: _ContextMenuPrimitive.Separator.Props): ReactElement {
  return (
    <_ContextMenuPrimitive.Separator
      className={cn(listSeparator, className)}
      data-slot="context-menu-separator"
      {...props}
    />
  );
}

export function ContextMenuShortcut({
  className,
  ...props
}: ComponentProps<"kbd">): ReactElement {
  return (
    <kbd
      className={cn(menuShortcut, className)}
      data-slot="context-menu-shortcut"
      {...props}
    />
  );
}

export function ContextMenuSub(
  props: _ContextMenuPrimitive.SubmenuRoot.Props
): ReactElement {
  return (
    <_ContextMenuPrimitive.SubmenuRoot
      data-slot="context-menu-sub"
      {...props}
    />
  );
}

export function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: _ContextMenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}): ReactElement {
  return (
    <_ContextMenuPrimitive.SubmenuTrigger
      className={cn(menuSubTrigger, className)}
      data-inset={inset}
      data-slot="context-menu-sub-trigger"
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto -me-0.5 opacity-80" />
    </_ContextMenuPrimitive.SubmenuTrigger>
  );
}

export function ContextMenuSubContent({
  className,
  indicator,
  sideOffset = 0,
  alignOffset,
  align = "start",
  ...props
}: _ContextMenuPrimitive.Popup.Props & {
  indicator?: ContextMenuIndicator;
  align?: _ContextMenuPrimitive.Positioner.Props["align"];
  sideOffset?: _ContextMenuPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: _ContextMenuPrimitive.Positioner.Props["alignOffset"];
}): ReactElement {
  const defaultAlignOffset = align === "center" ? undefined : -5;

  return (
    <ContextMenuContent
      align={align}
      alignOffset={alignOffset ?? defaultAlignOffset}
      className={className}
      data-slot="context-menu-sub-content"
      indicator={indicator}
      side="inline-end"
      sideOffset={sideOffset}
      {...props}
    />
  );
}

export const ContextMenuPrimitive = _ContextMenuPrimitive;
