"use client";

import { Fieldset as _FieldsetPrimitive } from "@base-ui/react/fieldset";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Fieldset({
  className,
  ...props
}: _FieldsetPrimitive.Root.Props): ReactElement {
  return (
    <_FieldsetPrimitive.Root
      className={cn("flex w-full max-w-64 flex-col gap-6", className)}
      data-slot="fieldset"
      {...props}
    />
  );
}
export function FieldsetLegend({
  className,
  ...props
}: _FieldsetPrimitive.Legend.Props): ReactElement {
  return (
    <_FieldsetPrimitive.Legend
      className={cn("font-semibold text-foreground", className)}
      data-slot="fieldset-legend"
      {...props}
    />
  );
}
export const FieldsetPrimitive = _FieldsetPrimitive;
