"use client";

import { Autocomplete as _AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { ChevronsUpDownIcon, XIcon } from "lucide-react";
import type { ReactElement, ReactNode, Ref } from "react";

import {
  touchTargetMin,
  triggerIcons,
  triggerIconsStatic,
} from "~/ui/config/interaction";
import {
  ListCheckIcon,
  type ListItemIndicator,
  listEmpty,
  listGroupLabel,
  listItemContent,
  listItemIndicatorLayout,
  listItemMarker,
  listRow,
  listSeparator,
} from "~/ui/config/list";
import { popoverAnimation, popoverPositioner } from "~/ui/config/popover";
import { Input } from "~/ui/input";
import type { FieldSizeWithNumber } from "~/ui/lib/ui-types";
import { ScrollArea } from "~/ui/scroll-area";

import { cn } from "~/lib/cn";

export const Autocomplete: typeof _AutocompletePrimitive.Root =
  _AutocompletePrimitive.Root;

export type AutocompleteInputProps = Omit<
  _AutocompletePrimitive.Input.Props,
  "size"
> & {
  showTrigger?: boolean;
  showClear?: boolean;
  startAddon?: ReactNode;
  size?: FieldSizeWithNumber;
  ref?: Ref<HTMLInputElement>;
  triggerProps?: _AutocompletePrimitive.Trigger.Props;
  clearProps?: _AutocompletePrimitive.Clear.Props;
};

export function AutocompleteInput({
  className,
  showTrigger = false,
  showClear = false,
  startAddon,
  size,
  triggerProps,
  clearProps,
  ...props
}: AutocompleteInputProps): ReactElement {
  const sizeValue = (size ?? "default") as FieldSizeWithNumber;

  return (
    <_AutocompletePrimitive.InputGroup
      className={cn(
        "relative not-has-[>*.w-full]:w-fit w-full text-foreground",
        "has-disabled:pointer-events-none has-disabled:opacity-disabled"
      )}
      data-slot="autocomplete-input-group"
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className={cn(
            // Layout & Size
            "pointer-events-none absolute inset-s-px inset-y-0 z-10 flex items-center",
            "ps-inset-3 has-[+[data-size=sm]]:ps-inset-2.5",
            // Shape & Border
            "opacity-80",
            // Child selectors
            triggerIcons
          )}
          data-slot="autocomplete-start-addon"
        >
          {startAddon}
        </div>
      )}
      <_AutocompletePrimitive.Input
        aria-label={
          (props["aria-label"] ?? props["aria-labelledby"])
            ? undefined
            : props.placeholder
        }
        className={cn(
          startAddon &&
            "data-[size=sm]:*:data-[slot=autocomplete-input]:ps-inset-7-5 *:data-[slot=autocomplete-input]:ps-inset-8-5 sm:data-[size=sm]:*:data-[slot=autocomplete-input]:ps-inset-7 sm:*:data-[slot=autocomplete-input]:ps-inset-8",
          sizeValue === "sm"
            ? "has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-input]:pe-field-xs"
            : "has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-input]:pe-7",
          className
        )}
        data-slot="autocomplete-input"
        render={<Input nativeInput size={sizeValue} />}
        {...props}
      />
      {showTrigger && (
        <AutocompleteTrigger
          className={cn(
            // Layout & Size
            "absolute top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center",
            "has-[+[data-slot=autocomplete-clear]]:hidden",
            // Shape & Border
            "rounded-md border border-transparent opacity-80 outline-none",
            // Transitions
            "transition-colors",
            // Pointer/Touch
            touchTargetMin,
            // Hover state
            "hover:opacity-100",
            // Child selectors
            triggerIcons,
            triggerIconsStatic,
            // Responsive
            "sm:size-7",
            sizeValue === "sm" ? "inset-e-0" : "inset-e-0.5"
          )}
          {...triggerProps}
        >
          <_AutocompletePrimitive.Icon data-slot="autocomplete-icon">
            <ChevronsUpDownIcon />
          </_AutocompletePrimitive.Icon>
        </AutocompleteTrigger>
      )}
      {showClear && (
        <AutocompleteClear
          className={cn(
            // Layout & Size
            "absolute top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center",
            "has-[+[data-slot=autocomplete-clear]]:hidden",
            // Shape & Border
            "rounded-md border border-transparent opacity-80 outline-none",
            // Transitions
            "transition-colors",
            // Pointer/Touch
            touchTargetMin,
            // Hover state
            "hover:opacity-100",
            // Child selectors
            triggerIcons,
            triggerIconsStatic,
            // Responsive
            "sm:size-7",
            sizeValue === "sm" ? "inset-e-0" : "inset-e-0.5"
          )}
          {...clearProps}
        >
          <XIcon />
        </AutocompleteClear>
      )}
    </_AutocompletePrimitive.InputGroup>
  );
}

export function AutocompletePopup({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  align = "start",
  anchor,
  portalProps,
  ...props
}: _AutocompletePrimitive.Popup.Props & {
  align?: _AutocompletePrimitive.Positioner.Props["align"];
  sideOffset?: _AutocompletePrimitive.Positioner.Props["sideOffset"];
  alignOffset?: _AutocompletePrimitive.Positioner.Props["alignOffset"];
  side?: _AutocompletePrimitive.Positioner.Props["side"];
  anchor?: _AutocompletePrimitive.Positioner.Props["anchor"];
  portalProps?: _AutocompletePrimitive.Portal.Props;
}): ReactElement {
  return (
    <_AutocompletePrimitive.Portal {...portalProps}>
      <_AutocompletePrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className={cn(popoverPositioner, "z-50 select-none")}
        data-slot="autocomplete-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <span
          className={cn(
            // Layout & Size
            "relative flex max-h-full min-w-(--anchor-width) max-w-(--available-width)",
            "origin-(--transform-origin)",
            // Hide chrome shell when popup has no items — prevents a hairline
            // sliver rendering at the empty state's border-only height.
            "in-data-empty:hidden",
            // Shape & Border
            "rounded-lg border bg-popover shadow-lg",
            // Transitions + enter/exit animation
            popoverAnimation,
            // Pseudo-elements
            "before:pointer-events-none before:absolute before:inset-0",
            "surface-glow",
            "before:rounded-inset-lg",
            // Theme variants
            "not-dark:bg-clip-padding",
            className
          )}
        >
          <_AutocompletePrimitive.Popup
            className="flex max-h-[min(var(--available-height),23rem)] flex-1 flex-col text-foreground"
            data-slot="autocomplete-popup"
            {...props}
          >
            {children}
          </_AutocompletePrimitive.Popup>
        </span>
      </_AutocompletePrimitive.Positioner>
    </_AutocompletePrimitive.Portal>
  );
}

export function AutocompleteItem({
  className,
  children,
  indicator,
  ...props
}: _AutocompletePrimitive.Item.Props & {
  /**
   * - `undefined` / omitted — flat flex, backward-compatible (no col reserved)
   * - `none`      — flat flex with explicit none semantics
   * - `start`     — grid; col-1 reserved for indicator (empty in Autocomplete context)
   * - `end`       — grid; col-2 reserved for indicator
   * - `start-box` — grid; col-1 shows a box that fills on `data-selected`
   */
  indicator?: ListItemIndicator;
}): ReactElement {
  return (
    <_AutocompletePrimitive.Item
      className={cn(
        listRow,
        indicator
          ? listItemIndicatorLayout[indicator]
          : listItemIndicatorLayout.none,
        className
      )}
      data-slot="autocomplete-item"
      {...props}
    >
      {indicator === "start-box" ? (
        <>
          <span className={cn("col-start-1", listItemMarker)}>
            <ListCheckIcon className="size-4 text-current" />
          </span>
          <span className={cn("col-start-2", listItemContent)}>{children}</span>
        </>
      ) : indicator === "end" ? (
        <>
          <span className={cn("col-start-1", listItemContent)}>{children}</span>
          <span className="col-start-2 in-data-selected:opacity-100 opacity-0">
            <ListCheckIcon />
          </span>
        </>
      ) : indicator === "start" ? (
        <span className={cn("col-start-2", listItemContent)}>{children}</span>
      ) : (
        children
      )}
    </_AutocompletePrimitive.Item>
  );
}

export function AutocompleteSeparator({
  className,
  ...props
}: _AutocompletePrimitive.Separator.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Separator
      className={cn(listSeparator, className)}
      data-slot="autocomplete-separator"
      {...props}
    />
  );
}

export function AutocompleteGroup({
  className,
  ...props
}: _AutocompletePrimitive.Group.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Group
      className={cn("[[role=group]+&]:mt-1.5", className)}
      data-slot="autocomplete-group"
      {...props}
    />
  );
}

export function AutocompleteGroupLabel({
  className,
  ...props
}: _AutocompletePrimitive.GroupLabel.Props): ReactElement {
  return (
    <_AutocompletePrimitive.GroupLabel
      className={cn(listGroupLabel, className)}
      data-slot="autocomplete-group-label"
      {...props}
    />
  );
}

export function AutocompleteEmpty({
  className,
  ...props
}: _AutocompletePrimitive.Empty.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Empty
      className={cn(listEmpty, className)}
      data-slot="autocomplete-empty"
      {...props}
    />
  );
}

export function AutocompleteRow({
  className,
  ...props
}: _AutocompletePrimitive.Row.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Row
      className={className}
      data-slot="autocomplete-row"
      {...props}
    />
  );
}

export function AutocompleteValue({
  ...props
}: _AutocompletePrimitive.Value.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Value data-slot="autocomplete-value" {...props} />
  );
}

export function AutocompleteList({
  className,
  ...props
}: _AutocompletePrimitive.List.Props): ReactElement {
  return (
    <ScrollArea scrollbarGutter scrollFade>
      <_AutocompletePrimitive.List
        className={cn(
          "not-empty:scroll-py-1 not-empty:p-1 in-data-has-overflow-y:pe-3",
          className
        )}
        data-slot="autocomplete-list"
        {...props}
      />
    </ScrollArea>
  );
}

export function AutocompleteClear({
  className,
  ...props
}: _AutocompletePrimitive.Clear.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Clear
      className={cn(
        // Layout & Size
        "absolute inset-e-0.5 top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center",
        // Shape & Border
        "rounded-md border border-transparent opacity-80 outline-none",
        // Transitions
        "transition-[color,background-color,box-shadow,opacity]",
        // Pointer/Touch
        touchTargetMin,
        // Hover state
        "hover:opacity-100",
        // Child selectors
        triggerIcons,
        triggerIconsStatic,
        // Responsive
        "sm:size-7",
        className
      )}
      data-slot="autocomplete-clear"
      {...props}
    >
      <XIcon />
    </_AutocompletePrimitive.Clear>
  );
}

export function AutocompleteStatus({
  className,
  ...props
}: _AutocompletePrimitive.Status.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Status
      className={cn(
        "px-3 py-2 font-medium text-muted-foreground text-xs empty:m-0 empty:p-0",
        className
      )}
      data-slot="autocomplete-status"
      {...props}
    />
  );
}

export function AutocompleteCollection({
  ...props
}: _AutocompletePrimitive.Collection.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Collection
      data-slot="autocomplete-collection"
      {...props}
    />
  );
}

export function AutocompleteTrigger({
  className,
  children,
  ...props
}: _AutocompletePrimitive.Trigger.Props): ReactElement {
  return (
    <_AutocompletePrimitive.Trigger
      className={className}
      data-slot="autocomplete-trigger"
      {...props}
    >
      {children}
    </_AutocompletePrimitive.Trigger>
  );
}

export const useAutocompleteFilter: typeof _AutocompletePrimitive.useFilter =
  _AutocompletePrimitive.useFilter;
export const AutocompletePrimitive = _AutocompletePrimitive;
