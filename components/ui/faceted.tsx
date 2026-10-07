"use client";

import { ChevronsUpDownIcon } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useState,
} from "react";

import { Badge } from "~/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "~/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";

import { cn } from "~/lib/cn";

type FacetedValue<Multiple extends boolean> = Multiple extends true
  ? string[]
  : string;

interface FacetedContextValue<Multiple extends boolean = boolean> {
  multiple?: Multiple;
  onItemSelect?: (value: string) => void;
  value?: FacetedValue<Multiple>;
}

const FacetedContext = createContext<FacetedContextValue<boolean> | null>(null);

function useFacetedContext(name: string) {
  const context = useContext(FacetedContext);
  if (!context) {
    throw new Error(`\`${name}\` must be within Faceted`);
  }
  return context;
}

interface FacetedProps<Multiple extends boolean = false>
  extends Omit<ComponentProps<typeof Popover>, "onOpenChange"> {
  children?: ReactNode;
  multiple?: Multiple;
  onOpenChange?: (open: boolean) => void;
  onValueChange?: (value: FacetedValue<Multiple> | undefined) => void;
  value?: FacetedValue<Multiple>;
}

export function Faceted<Multiple extends boolean = false>(
  props: FacetedProps<Multiple>
) {
  const {
    open: openProp,
    onOpenChange: onOpenChangeProp,
    value,
    onValueChange,
    children,
    multiple = false,
    ...facetedProps
  } = props;

  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : uncontrolledOpen;

  const onOpenChange = (newOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(newOpen);
    }
    onOpenChangeProp?.(newOpen);
  };

  const onItemSelect = (selectedValue: string) => {
    if (!onValueChange) return;

    if (multiple) {
      const currentValue = (Array.isArray(value) ? value : []) as string[];
      const newValue = currentValue.includes(selectedValue)
        ? currentValue.filter((v) => v !== selectedValue)
        : [...currentValue, selectedValue];
      onValueChange(newValue as FacetedValue<Multiple>);
    } else {
      if (value === selectedValue) {
        onValueChange(undefined);
      } else {
        onValueChange(selectedValue as FacetedValue<Multiple>);
      }

      requestAnimationFrame(() => onOpenChange(false));
    }
  };

  const contextValue: FacetedContextValue<typeof multiple> = {
    multiple,
    onItemSelect,
    value,
  };

  return (
    <FacetedContext.Provider value={contextValue}>
      <Popover onOpenChange={onOpenChange} open={open} {...facetedProps}>
        {children}
      </Popover>
    </FacetedContext.Provider>
  );
}

export function FacetedTrigger(props: ComponentProps<typeof PopoverTrigger>) {
  const { className, children, ...triggerProps } = props;

  return (
    <PopoverTrigger
      {...triggerProps}
      className={cn("justify-between text-left", className)}
    >
      {children}
    </PopoverTrigger>
  );
}

interface FacetedBadgeListProps extends ComponentProps<"div"> {
  badgeClassName?: string;
  max?: number;
  options?: { label: ReactNode; value: string }[];
  placeholder?: string;
}

export function FacetedBadgeList(props: FacetedBadgeListProps) {
  const {
    options = [],
    max = 2,
    placeholder = "Select options...",
    className,
    badgeClassName,
    ...badgeListProps
  } = props;

  const context = useFacetedContext("FacetedBadgeList");
  const values = Array.isArray(context.value)
    ? context.value
    : ([context.value].filter(Boolean) as string[]);

  const getLabel = (value: string) => {
    const option = options.find((opt) => opt.value === value);
    return option?.label ?? value;
  };

  if (!values || values.length === 0) {
    return (
      <div
        {...badgeListProps}
        className="flex w-full items-center gap-1 text-muted-foreground"
      >
        {placeholder}
        <ChevronsUpDownIcon className="ml-auto size-4.5 shrink-0 opacity-80 sm:size-4" />
      </div>
    );
  }

  return (
    <div
      {...badgeListProps}
      className={cn("flex flex-wrap items-center gap-1", className)}
    >
      {values.length > max ? (
        <Badge
          className={cn("rounded-sm px-1 font-normal", badgeClassName)}
          variant="secondary"
        >
          {values.length} selected
        </Badge>
      ) : (
        values.map((value) => (
          <Badge
            className={cn("rounded-sm px-1 font-normal", badgeClassName)}
            key={value}
            variant="secondary"
          >
            <span className="truncate">{getLabel(value)}</span>
          </Badge>
        ))
      )}
    </div>
  );
}

export function FacetedContent(
  props: ComponentProps<typeof PopoverContent> & {
    items?: ComponentProps<typeof Command>["items"];
  }
) {
  const { className, children, items, ...contentProps } = props;

  return (
    <PopoverContent
      {...contentProps}
      align="start"
      className={cn("w-50 p-0", className)}
    >
      <Command items={items}>{children}</Command>
    </PopoverContent>
  );
}

export const FacetedInput = CommandInput;

export const FacetedList = CommandList;

export const FacetedEmpty = CommandEmpty;

export const FacetedGroup = CommandGroup;

interface FacetedItemProps
  extends Omit<ComponentProps<typeof CommandItem>, "onSelect"> {
  onSelect?: (value: string) => void;
  value: string;
}

export function FacetedItem(props: FacetedItemProps) {
  const { value, onSelect, className, children, ...itemProps } = props;
  const context = useFacetedContext("FacetedItem");

  const isSelected = context.multiple
    ? Array.isArray(context.value) && context.value.includes(value)
    : context.value === value;

  const onItemSelect = (currentValue: string) => {
    if (onSelect) {
      onSelect(currentValue);
    } else if (context.onItemSelect) {
      context.onItemSelect(currentValue);
    }
  };

  return (
    <CommandItem
      aria-selected={isSelected}
      className={className}
      data-selected={isSelected || undefined}
      indicator="end"
      onClick={() => onItemSelect(value)}
      {...itemProps}
    >
      {children}
    </CommandItem>
  );
}

export const FacetedSeparator = CommandSeparator;
