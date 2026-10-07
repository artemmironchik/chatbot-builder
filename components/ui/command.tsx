"use client";

import { Dialog as _CommandDialogPrimitive } from "@base-ui/react/dialog";
import { SearchIcon } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactElement,
  useContext,
} from "react";

import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePrimitive,
  AutocompleteSeparator,
} from "~/ui/autocomplete";
import { type ListItemIndicator, listSearchIcon } from "~/ui/config/list";

import { cn } from "~/lib/cn";

const CommandContext = createContext<{ indicator?: ListItemIndicator }>({});

export const CommandDialog: typeof _CommandDialogPrimitive.Root =
  _CommandDialogPrimitive.Root;

export const CommandDialogPortal: typeof _CommandDialogPrimitive.Portal =
  _CommandDialogPrimitive.Portal;

export const CommandCreateHandle: typeof _CommandDialogPrimitive.createHandle =
  _CommandDialogPrimitive.createHandle;

export function CommandDialogTrigger(
  props: _CommandDialogPrimitive.Trigger.Props
): ReactElement {
  return (
    <_CommandDialogPrimitive.Trigger
      data-slot="command-dialog-trigger"
      {...props}
    />
  );
}

export function CommandDialogBackdrop({
  className,
  ...props
}: _CommandDialogPrimitive.Backdrop.Props): ReactElement {
  return (
    <_CommandDialogPrimitive.Backdrop
      className={cn(
        // Layout & Size
        "fixed inset-0 z-50",
        // Shape & Border
        "bg-overlay backdrop-blur-sm",
        // Transitions
        "transition-opacity duration-200",
        // Data variants
        "data-ending-style:opacity-0 data-starting-style:opacity-0",
        className
      )}
      data-slot="command-dialog-backdrop"
      {...props}
    />
  );
}

export function CommandDialogViewport({
  className,
  ...props
}: _CommandDialogPrimitive.Viewport.Props): ReactElement {
  return (
    <_CommandDialogPrimitive.Viewport
      className={cn(
        // Layout & Size
        "fixed inset-0 z-50 flex flex-col items-center px-4 py-[max(--spacing(4),4vh)]",
        // Responsive
        "sm:py-[10vh]",
        className
      )}
      data-slot="command-dialog-viewport"
      {...props}
    />
  );
}

export function CommandDialogPopup({
  className,
  children,
  portalProps,
  ...props
}: _CommandDialogPrimitive.Popup.Props & {
  portalProps?: _CommandDialogPrimitive.Portal.Props;
}): ReactElement {
  return (
    <CommandDialogPortal {...portalProps}>
      <CommandDialogBackdrop />
      <CommandDialogViewport>
        <_CommandDialogPrimitive.Popup
          className={cn(
            // Layout & Size
            "relative row-start-2 flex max-h-105 min-h-0 w-full min-w-0 max-w-xl",
            "scale-[calc(1-0.1*var(--nested-dialogs))] flex-col",
            // Shape & Border
            "rounded-2xl border bg-popover opacity-[calc(1-0.1*var(--nested-dialogs))] shadow-lg",
            "outline-none",
            // Typography
            "text-popover-foreground",
            // Transitions
            "transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform",
            // Pseudo-elements
            "before:pointer-events-none before:absolute before:inset-0",
            "surface-glow before:rounded-inset-2xl before:bg-muted/70",
            // Data variants
            "data-nested:data-ending-style:translate-y-8 data-nested:data-starting-style:translate-y-8",
            "data-nested-dialog-open:origin-top data-ending-style:scale-98 data-starting-style:scale-98",
            "data-ending-style:opacity-0 data-starting-style:opacity-0",
            // Theme variants
            "not-dark:bg-clip-padding",
            // Layout & Size
            "translate-y-[calc(-1.25rem*var(--nested-dialogs))]",
            "**:data-[slot=scroll-area-viewport]:data-has-overflow-y:pe-1",
            className
          )}
          data-slot="command-dialog-popup"
          {...props}
        >
          {children}
        </_CommandDialogPrimitive.Popup>
      </CommandDialogViewport>
    </CommandDialogPortal>
  );
}

export function Command({
  autoHighlight = "always",
  keepHighlight = true,
  indicator,
  ...props
}: ComponentProps<typeof Autocomplete> & {
  indicator?: ListItemIndicator;
}): ReactElement {
  return (
    <CommandContext.Provider value={{ indicator }}>
      <Autocomplete
        autoHighlight={autoHighlight}
        inline
        keepHighlight={keepHighlight}
        open
        {...props}
      />
    </CommandContext.Provider>
  );
}

export function CommandInput({
  className,
  placeholder,
  ...props
}: ComponentProps<typeof AutocompletePrimitive.Input>): ReactElement {
  return (
    <div
      className="flex items-center gap-2 border-b px-3"
      data-slot="command-input-wrapper"
    >
      <SearchIcon aria-hidden="true" className={listSearchIcon} />
      <AutocompletePrimitive.Input
        className={cn(
          "flex h-10 w-full bg-transparent py-2 text-base outline-none sm:text-sm",
          "disabled:disabled-state placeholder:text-muted-foreground disabled:cursor-not-allowed",
          className
        )}
        data-slot="command-input"
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
}

export function CommandList({
  className,
  ...props
}: ComponentProps<typeof AutocompleteList>): ReactElement {
  return (
    <AutocompleteList
      className={cn("not-empty:scroll-py-1 not-empty:p-1", className)}
      data-slot="command-list"
      {...props}
    />
  );
}

export function CommandEmpty({
  className,
  ...props
}: ComponentProps<typeof AutocompleteEmpty>): ReactElement {
  return (
    <AutocompleteEmpty
      className={className}
      data-slot="command-empty"
      {...props}
    />
  );
}

export function CommandPanel({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "relative min-h-0",
        // Shape & Border
        "rounded-t-xl not-has-[+[data-slot=command-footer]]:rounded-b-2xl border border-b-0 bg-popover",
        "not-dark:bg-clip-padding shadow-xs",
        // Pseudo-elements
        "before:pointer-events-none before:absolute before:inset-0",
        "before:rounded-t-inset-xl",
        // Child selectors
        "-mx-px not-has-[+[data-slot=command-footer]]:-mb-px [clip-path:inset(0_1px)]",
        "not-has-[+[data-slot=command-footer]]:[clip-path:inset(0_1px_1px_1px_round_0_0_calc(var(--radius-2xl)-1px)_calc(var(--radius-2xl)-1px))]",
        "**:data-[slot=scroll-area-scrollbar]:mt-2",
        className
      )}
      {...props}
    />
  );
}

export function CommandGroup({
  className,
  ...props
}: ComponentProps<typeof AutocompleteGroup>): ReactElement {
  return (
    <AutocompleteGroup
      className={className}
      data-slot="command-group"
      {...props}
    />
  );
}

export function CommandGroupLabel({
  className,
  ...props
}: ComponentProps<typeof AutocompleteGroupLabel>): ReactElement {
  return (
    <AutocompleteGroupLabel
      className={className}
      data-slot="command-group-label"
      {...props}
    />
  );
}

export function CommandCollection({
  ...props
}: ComponentProps<typeof AutocompleteCollection>): ReactElement {
  return <AutocompleteCollection data-slot="command-collection" {...props} />;
}

export function CommandItem({
  className,
  indicator: indicatorProp,
  ...props
}: ComponentProps<typeof AutocompleteItem>): ReactElement {
  const { indicator: ctxIndicator } = useContext(CommandContext);
  const indicator = indicatorProp ?? ctxIndicator;
  return (
    <AutocompleteItem
      className={className}
      data-slot="command-item"
      indicator={indicator}
      {...props}
    />
  );
}

export function CommandSeparator({
  className,
  ...props
}: ComponentProps<typeof AutocompleteSeparator>): ReactElement {
  return (
    <AutocompleteSeparator
      className={className}
      data-slot="command-separator"
      {...props}
    />
  );
}

export function CommandShortcut({
  className,
  ...props
}: ComponentProps<"kbd">): ReactElement {
  return (
    <kbd
      className={cn(
        "ms-auto font-medium font-sans text-muted-foreground/70 text-xs tracking-widest",
        className
      )}
      data-slot="command-shortcut"
      {...props}
    />
  );
}

export function CommandFooter({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex items-center justify-between gap-2 px-5 py-3",
        // Shape & Border
        "rounded-b-inset-2xl border-t",
        // Typography
        "text-muted-foreground text-xs",
        className
      )}
      data-slot="command-footer"
      {...props}
    />
  );
}
export const CommandDialogPrimitive = _CommandDialogPrimitive;
