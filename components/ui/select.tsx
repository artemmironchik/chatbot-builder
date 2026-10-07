"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { Select as _SelectPrimitive } from "@base-ui/react/select";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import {
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
} from "lucide-react";
import {
  type ButtonHTMLAttributes,
  createContext,
  type ReactElement,
  useContext,
} from "react";

import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
import {
  touchTarget,
  triggerIcons,
  triggerIconsDim,
  triggerIconsStatic,
} from "~/ui/config/interaction";
import {
  ListCheckIcon,
  type ListItemIndicator,
  listGroupLabel,
  listItemContent,
  listItemIndicatorLayout,
  listItemMarker,
  listRow,
  listSeparator,
} from "~/ui/config/list";
import { popoverAnimation, popoverPositioner } from "~/ui/config/popover";

import { cn } from "~/lib/cn";

export const Select: typeof _SelectPrimitive.Root = _SelectPrimitive.Root;

export type SelectRootProps = _SelectPrimitive.Root.Props<unknown, false>;

export const SelectListContext = createContext<ListItemIndicator>("start-box");

export const selectTriggerVariants = cva(
  // Shared layout and icon selectors for both appearances.
  cn(
    "select-none items-center justify-between text-left",
    touchTarget,
    triggerIcons,
    triggerIconsStatic,
    triggerIconsDim
  ),
  {
    defaultVariants: {
      appearance: "field",
      size: "default",
    },
    variants: {
      // `field` — canonical input shell (border, bg, shadow, focus/invalid/disabled rings,
      // dark/theme variants, transition, ::before highlight). `-self` dialect because the
      // trigger IS the focusable element. See `styles/globals.css`.
      // `button` — visually identical to the outline Button variant (border-input, bg-popover,
      // hover:bg-input, focus-ring). Use when the trigger lives inline with other buttons.
      appearance: {
        button: cn(
          // Button structural base
          "relative inline-flex shrink-0 cursor-pointer",
          "rounded-lg border outline-none",
          "whitespace-nowrap font-medium text-base",
          "sm:text-sm",
          "transition-[background-color,box-shadow,border,color,opacity]",
          "before:pointer-events-none before:absolute before:inset-0 before:rounded-inset-lg",
          // States
          "focus-visible:focus-ring",
          "disabled:disabled-state aria-disabled:disabled-state",
          // Outline variant colors
          "border-input bg-popover shadow-xs",
          "text-foreground",
          "not-disabled:not-active:not-data-pressed:surface-glow",
          "hover:bg-input data-pressed:bg-input",
          "not-dark:bg-clip-padding",
          "[:disabled,:active,[data-pressed]]:shadow-none"
        ),
        field: cn(inputShellBase, inputShellState, "min-w-36"),
      },
      size: {
        default: "h-field-md gap-2 px-inset-3 sm:h-field-sm",
        lg: "h-field-lg gap-2 px-inset-3 sm:h-field-md",
        sm: "h-field-sm gap-1.5 px-inset-2.5 sm:h-field-xs",
      },
    },
  }
);

export const selectTriggerIconClassName = "-me-1 size-4.5 opacity-80 sm:size-4";

export interface SelectButtonProps extends useRender.ComponentProps<"button"> {
  size?: VariantProps<typeof selectTriggerVariants>["size"];
}

export function SelectButton({
  className,
  size,
  render,
  children,
  ...props
}: SelectButtonProps): ReactElement {
  const typeValue: ButtonHTMLAttributes<HTMLButtonElement>["type"] = render
    ? undefined
    : "button";

  const defaultProps = {
    children: (
      <>
        <span className="flex-1 truncate in-data-placeholder:text-placeholder">
          {children}
        </span>
        <ChevronsUpDownIcon className={selectTriggerIconClassName} />
      </>
    ),
    className: cn(selectTriggerVariants({ size }), "min-w-0", className),
    "data-slot": "select-button",
    type: typeValue,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}

export type SelectTriggerProps = _SelectPrimitive.Trigger.Props &
  VariantProps<typeof selectTriggerVariants>;

export function SelectTrigger({
  className,
  size = "default",
  appearance = "field",
  children,
  ...props
}: SelectTriggerProps): ReactElement {
  return (
    <_SelectPrimitive.Trigger
      className={cn(selectTriggerVariants({ appearance, size }), className)}
      data-slot="select-trigger"
      {...props}
    >
      {children}
      <_SelectPrimitive.Icon data-slot="select-icon">
        <ChevronsUpDownIcon className={selectTriggerIconClassName} />
      </_SelectPrimitive.Icon>
    </_SelectPrimitive.Trigger>
  );
}

export function SelectValue({
  className,
  ...props
}: _SelectPrimitive.Value.Props): ReactElement {
  return (
    <_SelectPrimitive.Value
      className={cn(
        "flex-1 truncate data-placeholder:text-placeholder",
        className
      )}
      data-slot="select-value"
      {...props}
    />
  );
}

export function SelectPopup({
  className,
  children,
  indicator,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  alignItemWithTrigger = true,
  anchor,
  ...props
}: _SelectPrimitive.Popup.Props & {
  indicator?: ListItemIndicator;
  side?: _SelectPrimitive.Positioner.Props["side"];
  sideOffset?: _SelectPrimitive.Positioner.Props["sideOffset"];
  align?: _SelectPrimitive.Positioner.Props["align"];
  alignOffset?: _SelectPrimitive.Positioner.Props["alignOffset"];
  alignItemWithTrigger?: _SelectPrimitive.Positioner.Props["alignItemWithTrigger"];
  anchor?: _SelectPrimitive.Positioner.Props["anchor"];
}): ReactElement {
  return (
    <_SelectPrimitive.Portal>
      <_SelectPrimitive.Positioner
        align={align}
        alignItemWithTrigger={alignItemWithTrigger}
        alignOffset={alignOffset}
        anchor={anchor}
        className={cn(popoverPositioner, "z-50 select-none")}
        data-slot="select-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <_SelectPrimitive.Popup
          className={cn(
            "origin-(--transform-origin) text-foreground outline-none",
            popoverAnimation
          )}
          data-slot="select-popup"
          {...props}
        >
          <_SelectPrimitive.ScrollUpArrow
            className={cn(
              // Layout & Size
              "top-0 z-50 flex h-6 w-full items-center justify-center",
              // Pseudo-elements
              "before:pointer-events-none before:absolute before:inset-x-px before:top-px before:h-[200%]",
              "before:rounded-t-inset-lg before:bg-linear-to-b before:from-50%",
              "before:from-popover"
            )}
            data-slot="select-scroll-up-arrow"
          >
            <ChevronUpIcon className="relative size-4.5 sm:size-4" />
          </_SelectPrimitive.ScrollUpArrow>
          <div
            className={cn(
              // Layout & Size
              "relative h-full min-w-(--anchor-width)",
              // Shape & Border
              "rounded-lg border bg-popover shadow-lg",
              // Pseudo-elements
              "before:pointer-events-none before:absolute before:inset-0",
              "surface-glow before:rounded-inset-lg",
              // Theme variants
              "not-dark:bg-clip-padding"
            )}
          >
            <_SelectPrimitive.List
              className={cn(
                "max-h-(--available-height) overflow-y-auto p-1",
                className
              )}
              data-slot="select-list"
            >
              <SelectListContext.Provider value={indicator ?? "start-box"}>
                {children}
              </SelectListContext.Provider>
            </_SelectPrimitive.List>
          </div>
          <_SelectPrimitive.ScrollDownArrow
            className={cn(
              // Layout & Size
              "bottom-0 z-50 flex h-6 w-full items-center justify-center",
              // Pseudo-elements
              "before:pointer-events-none before:absolute before:inset-x-px before:bottom-px before:h-[200%]",
              "before:rounded-b-inset-lg before:bg-linear-to-t before:from-50%",
              "before:from-popover"
            )}
            data-slot="select-scroll-down-arrow"
          >
            <ChevronDownIcon className="relative size-4.5 sm:size-4" />
          </_SelectPrimitive.ScrollDownArrow>
        </_SelectPrimitive.Popup>
      </_SelectPrimitive.Positioner>
    </_SelectPrimitive.Portal>
  );
}

export const selectItemVariants = cva(
  cn(listRow, "in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)]"),
  {
    defaultVariants: { indicator: "start-box" },
    variants: {
      indicator: {
        end: listItemIndicatorLayout.end,
        // No reserved space; bg + color signals selection. Stacked selector
        // wins over `data-highlighted:bg-accent` via higher CSS specificity.
        none: cn(
          listItemIndicatorLayout.none,
          "data-selected:bg-primary/10 data-selected:text-primary",
          "data-selected:data-highlighted:bg-primary/15 data-selected:data-highlighted:text-primary"
        ),
        start: listItemIndicatorLayout.start,
        "start-box": listItemIndicatorLayout["start-box"],
      },
    },
  }
);

export interface SelectItemProps
  extends _SelectPrimitive.Item.Props,
    VariantProps<typeof selectItemVariants> {
  /**
   * Class applied to the inner content wrapper (the `ItemText` span that
   * directly parents `children`). Use this to style the flex row that
   * holds the item's icon + label, without affecting the outer `Item`.
   */
  contentClassName?: string;
}

export function SelectItem({
  className,
  contentClassName,
  children,
  indicator: indicatorProp,
  ...props
}: SelectItemProps): ReactElement {
  const ctxIndicator = useContext(SelectListContext);
  const indicator = indicatorProp ?? ctxIndicator;
  return (
    <_SelectPrimitive.Item
      className={cn(selectItemVariants({ indicator }), className)}
      data-slot="select-item"
      {...props}
    >
      {indicator === "none" ? (
        <_SelectPrimitive.ItemText
          className={cn(
            cn("min-w-0 flex-1 truncate", listItemContent),
            contentClassName
          )}
        >
          {children}
        </_SelectPrimitive.ItemText>
      ) : indicator === "end" ? (
        <>
          <_SelectPrimitive.ItemText
            className={cn(
              cn("col-start-1 min-w-0", listItemContent),
              contentClassName
            )}
          >
            {children}
          </_SelectPrimitive.ItemText>
          <_SelectPrimitive.ItemIndicator className="col-start-2">
            <ListCheckIcon />
          </_SelectPrimitive.ItemIndicator>
        </>
      ) : indicator === "start-box" ? (
        <>
          <span className={cn("col-start-1", listItemMarker)}>
            <ListCheckIcon className="size-4 text-current" />
          </span>
          <_SelectPrimitive.ItemText
            className={cn(
              cn("col-start-2 min-w-0", listItemContent),
              contentClassName
            )}
          >
            {children}
          </_SelectPrimitive.ItemText>
        </>
      ) : (
        <>
          <_SelectPrimitive.ItemIndicator className="col-start-1">
            <ListCheckIcon />
          </_SelectPrimitive.ItemIndicator>
          <_SelectPrimitive.ItemText
            className={cn(
              cn("col-start-2 min-w-0", listItemContent),
              contentClassName
            )}
          >
            {children}
          </_SelectPrimitive.ItemText>
        </>
      )}
    </_SelectPrimitive.Item>
  );
}

export function SelectSeparator({
  className,
  ...props
}: _SelectPrimitive.Separator.Props): ReactElement {
  return (
    <_SelectPrimitive.Separator
      className={cn(listSeparator, className)}
      data-slot="select-separator"
      {...props}
    />
  );
}

export function SelectGroup(props: _SelectPrimitive.Group.Props): ReactElement {
  return <_SelectPrimitive.Group data-slot="select-group" {...props} />;
}

export function SelectLabel({
  className,
  ...props
}: _SelectPrimitive.Label.Props): ReactElement {
  return (
    <_SelectPrimitive.Label
      className={cn(
        "not-in-data-[slot=field]:mb-2 inline-flex items-center gap-2 font-medium text-base/5.5 text-foreground sm:text-sm/5",
        className
      )}
      data-slot="select-label"
      {...props}
    />
  );
}

export function SelectGroupLabel({
  className,
  ...props
}: _SelectPrimitive.GroupLabel.Props): ReactElement {
  return (
    <_SelectPrimitive.GroupLabel
      className={cn(listGroupLabel, className)}
      data-slot="select-group-label"
      {...props}
    />
  );
}

export const SelectContent = SelectPopup;
export const SelectPrimitive = _SelectPrimitive;
