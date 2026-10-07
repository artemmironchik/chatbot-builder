"use client";

import { Combobox as _ComboboxPrimitive } from "@base-ui/react/combobox";
import { ChevronsUpDownIcon, XIcon } from "lucide-react";
import {
  type Context,
  createContext,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  useContext,
  useRef,
} from "react";

import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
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

export const ComboboxContext: Context<{
  chipsRef: RefObject<Element | null> | null;
  indicator?: ListItemIndicator;
  multiple: boolean;
}> = createContext<{
  chipsRef: RefObject<Element | null> | null;
  indicator?: ListItemIndicator;
  multiple: boolean;
}>({
  chipsRef: null,
  multiple: false,
});

type ComboboxBaseProps<
  Value,
  Multiple extends boolean | undefined,
  Item = Value,
> = _ComboboxPrimitive.Root.Props<Value, Multiple, Item>;

/**
 * Discriminated union enforcing one of two filtering strategies on the
 * Combobox root. Base UI filters from data, NOT from rendered children — so
 * one of these branches must be supplied or filtering silently no-ops.
 *
 * - **Uncontrolled** — `items` only; built-in filter via `Intl.Collator`.
 * - **Controlled** — `filteredItems` + `inputValue` + `onInputValueChange`
 *   for external/async filtering (typically with `useComboboxFilter`).
 *   `items` may still be passed as the label catalog for selected-value
 *   resolution while the consumer manages the rendered subset.
 */
type ComboboxItemsSource<
  Value,
  Multiple extends boolean | undefined,
  Item = Value,
> =
  | {
      items: NonNullable<ComboboxBaseProps<Value, Multiple, Item>["items"]>;
      filteredItems?: never;
    }
  | {
      items?: NonNullable<ComboboxBaseProps<Value, Multiple, Item>["items"]>;
      filteredItems: NonNullable<
        ComboboxBaseProps<Value, Multiple, Item>["filteredItems"]
      >;
      inputValue: NonNullable<
        ComboboxBaseProps<Value, Multiple, Item>["inputValue"]
      >;
      onInputValueChange: NonNullable<
        ComboboxBaseProps<Value, Multiple, Item>["onInputValueChange"]
      >;
    };

export type ComboboxRootProps<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
> = Omit<ComboboxBaseProps<Value, Multiple, Item>, "items" | "filteredItems"> &
  ComboboxItemsSource<Value, Multiple, Item> & {
    indicator?: ListItemIndicator;
  };

/**
 * Combobox root.
 *
 * **Filtering needs data, not children.** Pass `items` (recommended) or the
 * `filteredItems` + `inputValue` + `onInputValueChange` trio for manual/async
 * filtering. Static `<ComboboxItem>` children alone are rejected by the type
 * system — Base UI cannot introspect rendered JSX to filter.
 *
 * Render via `ComboboxList`'s render-function child:
 *
 * ```tsx
 * const ROLES = ["Engineer", "Designer", "Marketer"];
 *
 * <Combobox items={ROLES}>
 *   <ComboboxInput placeholder="Pick a role..." />
 *   <ComboboxPopup>
 *     <ComboboxList>
 *       {(role) => (
 *         <ComboboxItem key={role} value={role}>{role}</ComboboxItem>
 *       )}
 *     </ComboboxList>
 *   </ComboboxPopup>
 * </Combobox>
 * ```
 */
export function Combobox<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
>({
  indicator,
  ...props
}: ComboboxRootProps<Value, Multiple, Item>): ReactElement {
  const chipsRef = useRef<Element | null>(null);
  return (
    <ComboboxContext.Provider
      value={{ chipsRef, indicator, multiple: !!props.multiple }}
    >
      <_ComboboxPrimitive.Root
        {...(props as ComboboxBaseProps<Value, Multiple, Item>)}
      />
    </ComboboxContext.Provider>
  );
}

/**
 * Loose primitive prop alias kept for field wrappers that omit `items`
 * before re-injecting it internally. For direct `<Combobox>` use, the
 * stricter {@link ComboboxRootProps} is enforced on the component itself.
 */
export type ComboboxSingleRootProps<Item = string> =
  _ComboboxPrimitive.Root.Props<string, false, Item>;
export type ComboboxMultiRootProps<Item = string> =
  _ComboboxPrimitive.Root.Props<string, true, Item>;

export type ComboboxChipsInputProps = Omit<
  _ComboboxPrimitive.Input.Props,
  "size"
> & {
  size?: FieldSizeWithNumber;
  ref?: Ref<HTMLInputElement>;
};

export function ComboboxChipsInput({
  className,
  size = "default",
  ...props
}: ComboboxChipsInputProps): ReactElement {
  return (
    <_ComboboxPrimitive.Input
      className={cn(
        "min-w-12 flex-1 text-base outline-none placeholder:text-placeholder sm:text-sm [[data-slot=combobox-chip]+&]:ps-0.5",
        size === "sm" ? "ps-1.5" : "ps-2",
        className
      )}
      data-size={typeof size === "string" ? size : undefined}
      data-slot="combobox-chips-input"
      size={typeof size === "number" ? size : undefined}
      {...props}
    />
  );
}

export type ComboboxInputProps = Omit<
  _ComboboxPrimitive.Input.Props,
  "size"
> & {
  showTrigger?: boolean;
  showClear?: boolean;
  startAddon?: ReactNode;
  size?: FieldSizeWithNumber;
  ref?: Ref<HTMLInputElement>;
  triggerProps?: _ComboboxPrimitive.Trigger.Props;
  clearProps?: _ComboboxPrimitive.Clear.Props;
};

export function ComboboxInput({
  className,
  showTrigger = true,
  showClear = false,
  startAddon,
  size,
  triggerProps,
  clearProps,
  ...props
}: ComboboxInputProps): ReactElement {
  const sizeValue = (size ?? "default") as FieldSizeWithNumber;

  return (
    <_ComboboxPrimitive.InputGroup
      className={cn(
        "relative not-has-[>*.w-full]:w-fit w-full text-foreground",
        "has-disabled:pointer-events-none has-disabled:opacity-disabled"
      )}
      data-slot="combobox-input-group"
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
          data-slot="combobox-start-addon"
        >
          {startAddon}
        </div>
      )}
      <_ComboboxPrimitive.Input
        aria-label={
          (props["aria-label"] ?? props["aria-labelledby"])
            ? undefined
            : props.placeholder
        }
        className={cn(
          startAddon &&
            "data-[size=sm]:*:data-[slot=combobox-input]:ps-inset-7-5 *:data-[slot=combobox-input]:ps-inset-8-5 sm:data-[size=sm]:*:data-[slot=combobox-input]:ps-inset-7 sm:*:data-[slot=combobox-input]:ps-inset-8",
          sizeValue === "sm"
            ? "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:*:data-[slot=combobox-input]:pe-field-xs"
            : "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:*:data-[slot=combobox-input]:pe-7",
          className
        )}
        data-slot="combobox-input"
        render={
          <Input
            className="has-disabled:opacity-100"
            nativeInput
            size={sizeValue}
          />
        }
        {...props}
      />
      {showTrigger && (
        <ComboboxTrigger
          className={cn(
            // Layout & Size
            "absolute top-1/2 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center",
            "has-[+[data-slot=combobox-clear]]:hidden",
            // Shape & Border
            "rounded-md border border-transparent opacity-80 outline-none",
            // Transitions
            "transition-opacity",
            // Pointer/Touch
            touchTargetMin,
            // Hover state
            "hover:opacity-100",
            // Child selectors
            triggerIcons,
            triggerIconsStatic,
            // Responsive
            "sm:size-7",
            // Layout & Size
            "-translate-y-1/2",
            sizeValue === "sm" ? "inset-e-0" : "inset-e-0.5"
          )}
          {...triggerProps}
        >
          <_ComboboxPrimitive.Icon data-slot="combobox-icon">
            <ChevronsUpDownIcon />
          </_ComboboxPrimitive.Icon>
        </ComboboxTrigger>
      )}
      {showClear && (
        <ComboboxClear
          className={cn(
            // Layout & Size
            "absolute top-1/2 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center",
            "has-[+[data-slot=combobox-clear]]:hidden",
            // Shape & Border
            "rounded-md border border-transparent opacity-80 outline-none",
            // Transitions
            "transition-opacity",
            // Pointer/Touch
            touchTargetMin,
            // Hover state
            "hover:opacity-100",
            // Child selectors
            triggerIcons,
            triggerIconsStatic,
            // Responsive
            "sm:size-7",
            // Layout & Size
            "-translate-y-1/2",
            sizeValue === "sm" ? "inset-e-0" : "inset-e-0.5"
          )}
          {...clearProps}
        >
          <XIcon />
        </ComboboxClear>
      )}
    </_ComboboxPrimitive.InputGroup>
  );
}

export function ComboboxTrigger({
  className,
  children,
  ...props
}: _ComboboxPrimitive.Trigger.Props): ReactElement {
  return (
    <_ComboboxPrimitive.Trigger
      className={className}
      data-slot="combobox-trigger"
      {...props}
    >
      {children}
    </_ComboboxPrimitive.Trigger>
  );
}

export function ComboboxPopup({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  align = "start",
  anchor: anchorProp,
  portalProps,
  ...props
}: _ComboboxPrimitive.Popup.Props & {
  align?: _ComboboxPrimitive.Positioner.Props["align"];
  sideOffset?: _ComboboxPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: _ComboboxPrimitive.Positioner.Props["alignOffset"];
  side?: _ComboboxPrimitive.Positioner.Props["side"];
  anchor?: _ComboboxPrimitive.Positioner.Props["anchor"];
  portalProps?: _ComboboxPrimitive.Portal.Props;
}): ReactElement {
  const { chipsRef } = useContext(ComboboxContext);
  const anchor = anchorProp ?? chipsRef;

  return (
    <_ComboboxPrimitive.Portal {...portalProps}>
      <_ComboboxPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className={cn(popoverPositioner, "z-50 select-none")}
        data-slot="combobox-positioner"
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
            // `data-empty` lands on the positioner ancestor (base-ui), so
            // match via the `in-*` ancestor variant.
            "in-data-empty:hidden",
            // Shape & Border
            "rounded-lg border bg-popover shadow-lg",
            // Transitions + enter/exit animation
            popoverAnimation,
            // Pseudo-elements
            "before:pointer-events-none before:absolute before:inset-0",
            "surface-glow before:rounded-inset-lg",
            // Theme variants
            "not-dark:bg-clip-padding",
            className
          )}
        >
          <_ComboboxPrimitive.Popup
            className="flex max-h-[min(var(--available-height),23rem)] flex-1 flex-col text-foreground"
            data-slot="combobox-popup"
            {...props}
          >
            {children}
          </_ComboboxPrimitive.Popup>
        </span>
      </_ComboboxPrimitive.Positioner>
    </_ComboboxPrimitive.Portal>
  );
}

export function ComboboxItem({
  className,
  children,
  indicator: indicatorProp,
  ...props
}: _ComboboxPrimitive.Item.Props & {
  /**
   * - `start`     — check appears on left when selected
   * - `start-box` (default) — always-visible box on the left, fills on selection
   * - `end`       — check appears on right when selected
   * - `none`      — no indicator; bg + color signal selection
   */
  indicator?: ListItemIndicator;
}): ReactElement {
  const { indicator: ctxIndicator } = useContext(ComboboxContext);
  const indicator = indicatorProp ?? ctxIndicator ?? "start-box";
  return (
    <_ComboboxPrimitive.Item
      className={cn(
        listRow,
        "in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)]",
        listItemIndicatorLayout[indicator],
        className
      )}
      data-slot="combobox-item"
      {...props}
    >
      {indicator === "none" ? (
        <span className={listItemContent}>{children}</span>
      ) : indicator === "end" ? (
        <>
          <span className={cn("col-start-1", listItemContent)}>{children}</span>
          <_ComboboxPrimitive.ItemIndicator className="col-start-2">
            <ListCheckIcon />
          </_ComboboxPrimitive.ItemIndicator>
        </>
      ) : indicator === "start-box" ? (
        <>
          <span className={cn("col-start-1", listItemMarker)}>
            <ListCheckIcon className="size-4 text-current" />
          </span>
          <span className={cn("col-start-2", listItemContent)}>{children}</span>
        </>
      ) : (
        // start (default)
        <>
          <_ComboboxPrimitive.ItemIndicator className="col-start-1">
            <ListCheckIcon />
          </_ComboboxPrimitive.ItemIndicator>
          <span className={cn("col-start-2", listItemContent)}>{children}</span>
        </>
      )}
    </_ComboboxPrimitive.Item>
  );
}

export function ComboboxSeparator({
  className,
  ...props
}: _ComboboxPrimitive.Separator.Props): ReactElement {
  return (
    <_ComboboxPrimitive.Separator
      className={cn(listSeparator, className)}
      data-slot="combobox-separator"
      {...props}
    />
  );
}

export function ComboboxGroup({
  className,
  ...props
}: _ComboboxPrimitive.Group.Props): ReactElement {
  return (
    <_ComboboxPrimitive.Group
      className={cn("[[role=group]+&]:mt-1.5", className)}
      data-slot="combobox-group"
      {...props}
    />
  );
}

export function ComboboxGroupLabel({
  className,
  ...props
}: _ComboboxPrimitive.GroupLabel.Props): ReactElement {
  return (
    <_ComboboxPrimitive.GroupLabel
      className={cn(listGroupLabel, className)}
      data-slot="combobox-group-label"
      {...props}
    />
  );
}

export function ComboboxEmpty({
  className,
  ...props
}: _ComboboxPrimitive.Empty.Props): ReactElement {
  return (
    <_ComboboxPrimitive.Empty
      className={cn(listEmpty, className)}
      data-slot="combobox-empty"
      {...props}
    />
  );
}

export function ComboboxRow({
  className,
  ...props
}: _ComboboxPrimitive.Row.Props): ReactElement {
  return (
    <_ComboboxPrimitive.Row
      className={className}
      data-slot="combobox-row"
      {...props}
    />
  );
}

export function ComboboxValue({
  ...props
}: _ComboboxPrimitive.Value.Props): ReactElement {
  return <_ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

/**
 * Renders the filtered items. Pass a render-function child that maps over
 * the root's `items`/`filteredItems`. Static `<ComboboxItem>` children
 * disable filtering — Base UI works from the data array, not the rendered
 * tree.
 *
 * ```tsx
 * <ComboboxList>
 *   {(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}
 * </ComboboxList>
 * ```
 */
export function ComboboxList({
  className,
  ...props
}: _ComboboxPrimitive.List.Props): ReactElement {
  return (
    <ScrollArea scrollbarGutter scrollFade>
      <_ComboboxPrimitive.List
        className={cn(
          "not-empty:scroll-py-1 not-empty:px-1 not-empty:py-1 in-data-has-overflow-y:pe-3",
          className
        )}
        data-slot="combobox-list"
        {...props}
      />
    </ScrollArea>
  );
}

export function ComboboxClear({
  className,
  ...props
}: _ComboboxPrimitive.Clear.Props): ReactElement {
  return (
    <_ComboboxPrimitive.Clear
      className={className}
      data-slot="combobox-clear"
      {...props}
    />
  );
}

export function ComboboxStatus({
  className,
  ...props
}: _ComboboxPrimitive.Status.Props): ReactElement {
  return (
    <_ComboboxPrimitive.Status
      className={cn(
        "px-3 py-2 font-medium text-muted-foreground text-xs empty:m-0 empty:p-0",
        className
      )}
      data-slot="combobox-status"
      {...props}
    />
  );
}

export function ComboboxCollection(
  props: _ComboboxPrimitive.Collection.Props
): ReactElement {
  return (
    <_ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  );
}

export function ComboboxChips({
  className,
  children,
  startAddon,
  ...props
}: _ComboboxPrimitive.Chips.Props & {
  startAddon?: ReactNode;
}): ReactElement {
  const { chipsRef } = useContext(ComboboxContext);

  return (
    <_ComboboxPrimitive.Chips
      className={cn(
        inputShellBase,
        inputShellState,
        // Layout — chips need to wrap when value array overflows the row.
        // Padding tuned so that `chip + padding + border == form-h-* outer`,
        // keeping the chips wrapper visually identical to the single-input
        // shell when no chips are present.
        "min-h-field-md flex-wrap content-center items-center gap-1 p-0.5",
        "has-data-[size=lg]:min-h-field-lg has-data-[size=sm]:min-h-field-sm",
        "sm:min-h-field-sm sm:has-data-[size=lg]:min-h-field-md sm:has-data-[size=sm]:min-h-field-xs",
        // Chip pills sized so chip + 2*p + 2*border == outer form-h.
        "*:min-h-7 has-data-[size=lg]:*:min-h-8 has-data-[size=sm]:*:min-h-6",
        "sm:*:min-h-6 sm:has-data-[size=lg]:*:min-h-7 sm:has-data-[size=sm]:*:min-h-5",
        className
      )}
      data-slot="combobox-chips"
      ref={chipsRef as Ref<HTMLDivElement> | null}
      {...props}
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className={cn(
            // Layout & Size
            "flex shrink-0 items-center ps-2 has-[~[data-size=sm]]:has-[+[data-slot=combobox-chip]]:pe-1.5",
            "has-[~[data-size=sm]]:ps-1.5 has-[+[data-slot=combobox-chip]]:pe-2",
            // Shape & Border
            "opacity-80",
            // Child selectors
            "[&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4",
            "[&_svg]:pointer-events-none [&_svg]:-ms-0.5 [&_svg]:-me-1.5"
          )}
          data-slot="combobox-start-addon"
        >
          {startAddon}
        </div>
      )}
      {children}
    </_ComboboxPrimitive.Chips>
  );
}

export function ComboboxChip({
  children,
  removeProps,
  ...props
}: _ComboboxPrimitive.Chip.Props & {
  removeProps?: _ComboboxPrimitive.ChipRemove.Props;
}): ReactElement {
  return (
    <_ComboboxPrimitive.Chip
      className={cn(
        // Layout & Size
        "flex items-center ps-2",
        // Shape & Border
        "rounded-inset-md bg-accent outline-none",
        // Typography
        "font-medium text-accent-foreground text-sm",
        // Child selectors
        "[&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
        // Responsive
        "sm:text-xs/(--text-xs--line-height)"
      )}
      data-slot="combobox-chip"
      {...props}
    >
      {children}
      <ComboboxChipRemove {...removeProps} />
    </_ComboboxPrimitive.Chip>
  );
}

export function ComboboxChipRemove(
  props: _ComboboxPrimitive.ChipRemove.Props
): ReactElement {
  return (
    <_ComboboxPrimitive.ChipRemove
      aria-label="Remove"
      className={cn(
        // Layout & Size
        "h-full shrink-0 cursor-pointer px-1.5",
        // Shape & Border
        "opacity-80",
        // Hover state
        "hover:opacity-100",
        // Child selectors
        "[&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5"
      )}
      data-slot="combobox-chip-remove"
      {...props}
    >
      <XIcon />
    </_ComboboxPrimitive.ChipRemove>
  );
}

export const useComboboxFilter: typeof _ComboboxPrimitive.useFilter =
  _ComboboxPrimitive.useFilter;
export const ComboboxPrimitive = _ComboboxPrimitive;
