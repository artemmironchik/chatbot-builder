"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

const labelVariants = cva(
  "inline-flex items-center gap-2 font-medium text-foreground",
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        default: "text-base/5.5 sm:text-sm/5",
        sublabel: "text-muted-foreground text-xs uppercase tracking-wide",
      },
    },
  }
);

type LabelProps = useRender.ComponentProps<"label"> &
  VariantProps<typeof labelVariants>;

export function Label({
  className,
  variant,
  render,
  ...props
}: LabelProps): ReactElement {
  const defaultProps = {
    className: cn(labelVariants({ variant }), className),
    "data-slot": "label",
  };

  return useRender({
    defaultTagName: "label",
    props: mergeProps<"label">(defaultProps, props),
    render,
  });
}
