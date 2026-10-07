"use client";

import { Form as _FormPrimitive } from "@base-ui/react/form";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Form({
  className,
  ...props
}: _FormPrimitive.Props): ReactElement {
  return (
    <_FormPrimitive
      className={cn("flex w-full flex-col gap-4", className)}
      data-slot="form"
      {...props}
    />
  );
}
export const FormPrimitive = _FormPrimitive;
