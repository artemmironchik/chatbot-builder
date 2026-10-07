import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { CSSProperties } from "react";

import { cn } from "~/lib/cn";

type Size = "default" | "sm" | "lg";
type DynamicSize = Size | (string & {});

const sizes: DynamicSize[] = ["default", "sm", "lg"];

const hitboxVariants = cva(
  "relative [--size-default:12px] [--size-lg:16px] [--size-sm:8px] after:absolute after:content-['']",
  {
    defaultVariants: {
      debug: false,
      position: "all",
      radius: "none",
      size: "default",
    },
    variants: {
      debug: {
        false: "",
        true: "after:border after:border-destructive after:border-dashed after:bg-destructive/20",
      },
      position: {
        all: "after:[inset:calc(-1*var(--size))]",
        bottom:
          "after:[bottom:calc(-1*var(--size))] after:[height:var(--size)] after:[left:0] after:[right:0]",
        horizontal:
          "after:[bottom:0] after:[left:calc(-1*var(--size))] after:[right:calc(-1*var(--size))] after:[top:0]",
        left: "after:[bottom:0] after:[left:calc(-1*var(--size))] after:[top:0] after:[width:var(--size)]",
        right:
          "after:[bottom:0] after:[right:calc(-1*var(--size))] after:[top:0] after:[width:var(--size)]",
        top: "after:[height:var(--size)] after:[left:0] after:[right:0] after:[top:calc(-1*var(--size))]",
        vertical:
          "after:[bottom:calc(-1*var(--size))] after:[left:0] after:[right:0] after:[top:calc(-1*var(--size))]",
      },
      radius: {
        full: "after:rounded-full",
        lg: "after:rounded-lg",
        md: "after:rounded-md",
        none: "",
        sm: "after:rounded-sm",
      },
      size: {
        default: "[--size:var(--size-default)]",
        dynamic: "[--size:var(--size)]",
        lg: "[--size:var(--size-lg)]",
        sm: "[--size:var(--size-sm)]",
      },
    },
  }
);

interface HitboxProps
  extends useRender.ComponentProps<"div">,
    Omit<VariantProps<typeof hitboxVariants>, "size"> {
  size?: DynamicSize;
}

export function Hitbox(props: HitboxProps) {
  const {
    className,
    style,
    size,
    position,
    radius,
    debug = false,
    render,
    ...hitboxProps
  } = props;

  const isDynamicSize = size && !sizes.includes(size);

  return useRender({
    props: {
      ...hitboxProps,
      className: cn(
        hitboxVariants({
          debug,
          position,
          radius,
          size: isDynamicSize ? "dynamic" : (size as Size),
        }),
        className
      ),
      style: {
        ...(isDynamicSize && { "--size": size }),
        ...style,
      } as CSSProperties,
    },
    render,
    state: {
      slot: "hitbox",
    },
  });
}
