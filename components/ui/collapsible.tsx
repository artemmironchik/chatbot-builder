"use client";

import { Collapsible as _CollapsiblePrimitive } from "@base-ui/react/collapsible";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Collapsible({
  ...props
}: _CollapsiblePrimitive.Root.Props): ReactElement {
  return <_CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

export function CollapsibleTrigger({
  className,
  ...props
}: _CollapsiblePrimitive.Trigger.Props): ReactElement {
  return (
    <_CollapsiblePrimitive.Trigger
      className={cn("cursor-pointer", className)}
      data-slot="collapsible-trigger"
      {...props}
    />
  );
}

export function CollapsibleContent({
  className,
  ...props
}: _CollapsiblePrimitive.Panel.Props): ReactElement {
  return (
    <_CollapsiblePrimitive.Panel
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0",
        className
      )}
      data-slot="collapsible-panel"
      {...props}
    />
  );
}

export const CollapsiblePrimitive = _CollapsiblePrimitive;
