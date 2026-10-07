import type { FieldSizeWithNumber } from "~/ui/lib/ui-types";

import { cn } from "~/lib/cn";

export const inputShellBase = cn(
  "surface-glow",
  "relative inline-flex w-full rounded-lg border border-input bg-background text-base text-foreground shadow-glow",
  "transition-[box-shadow,border-color,background-color,color] duration-150 ease-out",
  "before:pointer-events-none before:absolute before:inset-0 before:rounded-inset-lg",
  "not-dark:bg-clip-padding sm:text-sm"
);

export const inputShellState = cn(
  "outline-none",
  "focus-visible:shadow-none has-focus-visible:shadow-none",
  "has-[aria-invalid]:shadow-none aria-invalid:shadow-none",
  "has-[data-disabled]:shadow-none data-disabled:shadow-none",
  "data-pressed:shadow-none",
  "focus-visible:before:shadow-none has-focus-visible:before:shadow-none",
  "has-[aria-invalid]:before:shadow-none aria-invalid:before:shadow-none",
  "data-disabled:before:shadow-none",
  "focus-visible:focus-ring has-focus-visible:focus-ring",
  "focus-visible:border-ring has-focus-visible:border-ring",
  "aria-invalid:error-state has-[aria-invalid]:error-state",
  "data-disabled:disabled-state",
  "has-[input:disabled]:opacity-disabled has-data-disabled:opacity-disabled",
  "has-[:-webkit-autofill]:bg-foreground/5 has-autofill:bg-foreground/5"
);

export function inputShellHeight(
  size: FieldSizeWithNumber = "default"
): string {
  if (size === "sm") return "h-field-sm sm:h-field-xs";
  if (size === "lg") return "h-field-lg sm:h-field-md";
  if (typeof size === "number") return "";
  return "h-field-md sm:h-field-sm";
}
