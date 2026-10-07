"use client";

import { CheckboxGroup as _CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export type CheckboxGroupProps = _CheckboxGroupPrimitive.Props;

export function CheckboxGroup({
  className,
  ...props
}: _CheckboxGroupPrimitive.Props): ReactElement {
  return (
    <_CheckboxGroupPrimitive
      className={cn("flex flex-col items-start gap-3", className)}
      {...props}
    />
  );
}
export const CheckboxGroupPrimitive = _CheckboxGroupPrimitive;
