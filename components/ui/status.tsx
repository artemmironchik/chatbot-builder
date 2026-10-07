import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

export const statusVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border px-2.5 py-1 font-medium text-xs transition-colors",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default:
          "border-transparent bg-muted text-muted-foreground **:data-[slot=status-indicator]:bg-muted-foreground",
        error:
          "border-destructive/20 bg-destructive/10 text-destructive **:data-[slot=status-indicator]:bg-destructive",
        info: "border-info/20 bg-info/10 text-info **:data-[slot=status-indicator]:bg-info",
        success:
          "border-success/20 bg-success/10 text-success **:data-[slot=status-indicator]:bg-success",
        warning:
          "border-warning/20 bg-warning/10 text-warning **:data-[slot=status-indicator]:bg-warning",
      },
    },
  }
);

interface StatusProps
  extends VariantProps<typeof statusVariants>,
    ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function Status(props: StatusProps) {
  const { className, variant = "default", render, ...rootProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(statusVariants({ variant }), className),
      },
      rootProps
    ),
    render,
    state: {
      slot: "status",
      variant,
    },
  });
}

export function StatusIndicator(props: ComponentProps<"div">) {
  const { className, ...indicatorProps } = props;

  return (
    <div
      data-slot="status-indicator"
      {...indicatorProps}
      className={cn(
        "relative flex size-2 shrink-0 rounded-full",
        "before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-inherit motion-reduce:before:animate-none",
        "after:absolute after:inset-0.5 after:rounded-full after:bg-inherit",
        className
      )}
    />
  );
}

export function StatusLabel(props: ComponentProps<"div">) {
  const { className, ...labelProps } = props;

  return (
    <div
      data-slot="status-label"
      {...labelProps}
      className={cn("leading-none", className)}
    />
  );
}
