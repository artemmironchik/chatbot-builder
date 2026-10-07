"use client";

import { Accordion as _AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon } from "lucide-react";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Accordion(props: _AccordionPrimitive.Root.Props): ReactElement {
  return <_AccordionPrimitive.Root data-slot="accordion" {...props} />;
}

export function AccordionItem({
  className,
  ...props
}: _AccordionPrimitive.Item.Props): ReactElement {
  return (
    <_AccordionPrimitive.Item
      className={cn("border-b last:border-b-0", className)}
      data-slot="accordion-item"
      {...props}
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: _AccordionPrimitive.Trigger.Props): ReactElement {
  return (
    <_AccordionPrimitive.Header className="flex">
      <_AccordionPrimitive.Trigger
        className={cn(
          // Layout & Size
          "flex flex-1 cursor-pointer items-start justify-between gap-4 py-4",
          // Shape & Border
          "rounded-md outline-none",
          // Typography
          "text-left font-medium text-foreground/75 text-sm",
          // Transitions
          "transition-[box-shadow,color]",
          // Hover state
          "hover:text-foreground",
          // Focus state
          "focus-visible:focus-ring",
          // Disabled state
          "disabled:disabled-state",
          // Data variants
          "data-panel-open:*:data-[slot=accordion-indicator]:rotate-180",
          className
        )}
        data-slot="accordion-trigger"
        {...props}
      >
        {children}
        <ChevronDownIcon
          className="pointer-events-none size-4 shrink-0 translate-y-0.5 opacity-80 transition-transform duration-200 ease-in-out"
          data-slot="accordion-indicator"
        />
      </_AccordionPrimitive.Trigger>
    </_AccordionPrimitive.Header>
  );
}

export function AccordionPanel({
  className,
  children,
  ...props
}: _AccordionPrimitive.Panel.Props): ReactElement {
  return (
    <_AccordionPrimitive.Panel
      className={cn(
        // Layout & Size
        "h-(--accordion-panel-height) overflow-hidden",
        // Typography
        "text-muted-foreground text-sm",
        // Transitions
        "transition-[height] duration-200 ease-in-out",
        // Data variants
        "data-ending-style:h-0 data-starting-style:h-0"
      )}
      data-slot="accordion-panel"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </_AccordionPrimitive.Panel>
  );
}

export const AccordionContent = AccordionPanel;
export const AccordionPrimitive = _AccordionPrimitive;
