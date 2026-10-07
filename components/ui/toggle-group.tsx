"use client";

import type { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as _ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import {
  type ComponentProps,
  type Context,
  createContext,
  type ReactElement,
  useContext,
} from "react";

import { Separator } from "~/ui/separator";
import { Toggle as ToggleComponent, type toggleVariants } from "~/ui/toggle";

import { cn } from "~/lib/cn";

export const ToggleGroupContext: Context<VariantProps<typeof toggleVariants>> =
  createContext<VariantProps<typeof toggleVariants>>({
    size: "default",
    variant: "default",
  });

const toggleGroupVariants = cva(
  cn(
    // Layout & Size
    "flex w-fit",
    // Child selectors
    "*:focus-visible:z-10"
  ),
  {
    compoundVariants: [
      {
        class: [
          "*:not-first:rounded-s-none",
          "*:not-last:rounded-e-none",
          "*:not-last:border-e-0",
          "*:not-first:before:rounded-s-none",
          "*:not-last:before:rounded-e-none",
        ],
        orientation: "horizontal",
        variant: "outline",
      },
      {
        class: [
          "flex-col",
          "*:not-first:rounded-t-none",
          "*:not-last:rounded-b-none",
          "*:not-last:border-b-0",
          "*:not-first:before:rounded-t-none",
          "*:not-last:before:rounded-b-none",
          "*:data-[slot=toggle]:not-last:before:hidden",
        ],
        orientation: "vertical",
        variant: "outline",
      },
    ],
    defaultVariants: {
      orientation: "horizontal",
      variant: "default",
    },
    variants: {
      orientation: {
        horizontal: "*:pointer-coarse:after:min-w-auto",
        vertical: "*:pointer-coarse:after:min-h-auto",
      },
      variant: {
        default: "gap-0.5",
        outline: "",
      },
    },
  }
);

export type ToggleGroupProps = _ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants>;

export function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  orientation = "horizontal",
  children,
  ...props
}: ToggleGroupProps): ReactElement {
  return (
    <_ToggleGroupPrimitive
      className={cn(toggleGroupVariants({ orientation, variant }), className)}
      data-size={size}
      data-slot="toggle-group"
      data-variant={variant}
      orientation={orientation}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ size, variant }}>
        {children}
      </ToggleGroupContext.Provider>
    </_ToggleGroupPrimitive>
  );
}

export function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>): ReactElement {
  const context = useContext(ToggleGroupContext);

  const resolvedVariant = context.variant || variant;
  const resolvedSize = context.size || size;

  return (
    <ToggleComponent
      className={className}
      data-size={resolvedSize}
      data-variant={resolvedVariant}
      size={resolvedSize}
      variant={resolvedVariant}
      {...props}
    >
      {children}
    </ToggleComponent>
  );
}

export function ToggleGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: {
  className?: string;
} & ComponentProps<typeof Separator>): ReactElement {
  return (
    <Separator
      className={cn(
        // Layout & Size
        "pointer-events-none relative",
        // Visual
        "bg-input",
        // Pseudo-elements
        "before:absolute before:inset-0",
        className
      )}
      orientation={orientation}
      {...props}
    />
  );
}
export const ToggleGroupPrimitive = _ToggleGroupPrimitive;
