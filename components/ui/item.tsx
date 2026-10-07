"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";

import { Separator } from "~/ui/separator";

import { cn } from "~/lib/cn";

const itemVariants = cva(
  cn(
    // Layout & Size
    "group/item flex w-full flex-wrap items-center",
    // Shape & Border
    "rounded-xl border",
    // Typography
    "text-sm",
    // Transitions
    "transition-colors duration-150",
    // Focus
    "outline-none",
    "focus-visible:focus-ring focus-visible:border-ring",
    // Child selectors
    "[a]:transition-colors [a]:hover:bg-muted"
  ),
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "gap-2.5 px-3 py-2.5",
        sm: "gap-2 px-2.5 py-2",
        xs: "gap-1.5 in-data-[slot=dropdown-menu-content]:p-0 px-2 py-1.5",
      },
      variant: {
        default: "border-transparent",
        muted: "border-transparent bg-muted/50",
        outline: "border-border",
      },
    },
  }
);

export function ItemGroup({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "group/item-group flex w-full flex-col gap-3",
        "has-data-[size=sm]:gap-2 has-data-[size=xs]:gap-1.5",
        className
      )}
      data-slot="item-group"
      role="list"
      {...props}
    />
  );
}

export function ItemSeparator({
  className,
  ...props
}: ComponentProps<typeof Separator>): ReactElement {
  return (
    <Separator
      className={cn("my-1.5", className)}
      data-slot="item-separator"
      orientation="horizontal"
      {...props}
    />
  );
}

export function Item({
  className,
  render,
  size = "default",
  variant = "default",
  ...props
}: useRender.ComponentProps<"div"> &
  VariantProps<typeof itemVariants>): ReactElement {
  const defaultProps = {
    className: cn(itemVariants({ size, variant }), className),
    "data-size": size,
    "data-slot": "item",
    "data-variant": variant,
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
    state: {
      size,
      slot: "item",
      variant,
    },
  });
}

const itemMediaVariants = cva(
  cn(
    // Layout & Size
    "flex shrink-0 items-center justify-center gap-2",
    // Alignment
    "group-has-data-[slot=item-description]/item:translate-y-0.5",
    "group-has-data-[slot=item-description]/item:self-start",
    // Child selectors
    "[&_svg]:pointer-events-none"
  ),
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "[&_svg:not([class*='size-'])]:size-4",
        image: cn(
          // Layout & Size
          "size-10 overflow-hidden",
          // Shape & Border
          "rounded-lg",
          // Responsive sizes
          "group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6",
          // Child selectors
          "[&_img]:size-full [&_img]:object-cover"
        ),
      },
    },
  }
);

export function ItemMedia({
  className,
  variant = "default",
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof itemMediaVariants>): ReactElement {
  return (
    <div
      className={cn(itemMediaVariants({ variant }), className)}
      data-slot="item-media"
      data-variant={variant}
      {...props}
    />
  );
}

export function ItemContent({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex flex-1 flex-col gap-0.5",
        "group-data-[size=xs]/item:gap-0",
        // Child selectors
        "[&+[data-slot=item-content]]:flex-none",
        className
      )}
      data-slot="item-content"
      {...props}
    />
  );
}

export function ItemTitle({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Typography
        "line-clamp-1 font-medium text-sm leading-snug",
        // Layout & Size
        "flex w-fit items-center gap-2",
        // Decoration
        "underline-offset-4",
        className
      )}
      data-slot="item-title"
      {...props}
    />
  );
}

export function ItemDescription({
  className,
  ...props
}: ComponentProps<"p">): ReactElement {
  return (
    <p
      className={cn(
        // Typography
        "line-clamp-2 text-left font-normal text-muted-foreground text-sm leading-normal",
        // Responsive sizes
        "group-data-[size=xs]/item:text-xs",
        // Child selectors
        "[&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      data-slot="item-description"
      {...props}
    />
  );
}

export function ItemActions({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn("flex items-center gap-1.5", className)}
      data-slot="item-actions"
      {...props}
    />
  );
}

export function ItemHeader({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      data-slot="item-header"
      {...props}
    />
  );
}

export function ItemFooter({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      data-slot="item-footer"
      {...props}
    />
  );
}
