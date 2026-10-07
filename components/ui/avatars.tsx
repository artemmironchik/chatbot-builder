"use client";

import { Avatar as _AvatarPrimitive } from "@base-ui/react/avatar";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import {
  Children,
  type ComponentProps,
  type CSSProperties,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

import { cn } from "~/lib/cn";

const avatarVariants = cva(
  cn(
    "group/avatar relative inline-flex shrink-0 select-none items-center justify-center",
    "rounded-full bg-background align-middle font-medium",
    "after:absolute after:inset-0 after:rounded-inherit after:border after:border-border after:mix-blend-darken",
    "dark:after:mix-blend-lighten"
  ),
  {
    defaultVariants: { size: "default" },
    variants: {
      size: {
        default: "size-8 text-sm",
        lg: "size-10 text-base",
        sm: "size-6 text-xs",
      },
    },
  }
);

type AvatarProps = _AvatarPrimitive.Root.Props &
  VariantProps<typeof avatarVariants>;

export function Avatar({
  className,
  size,
  ...props
}: AvatarProps): ReactElement {
  return (
    <_AvatarPrimitive.Root
      className={cn(avatarVariants({ size }), className)}
      data-size={size ?? "default"}
      data-slot="avatar"
      {...props}
    />
  );
}

export function AvatarImage({
  className,
  ...props
}: _AvatarPrimitive.Image.Props): ReactElement {
  return (
    <_AvatarPrimitive.Image
      className={cn("size-full rounded-inherit object-cover", className)}
      data-slot="avatar-image"
      {...props}
    />
  );
}

export function AvatarFallback({
  className,
  ...props
}: _AvatarPrimitive.Fallback.Props): ReactElement {
  return (
    <_AvatarPrimitive.Fallback
      className={cn(
        "flex size-full items-center justify-center rounded-inherit bg-muted text-muted-foreground",
        className
      )}
      data-slot="avatar-fallback"
      {...props}
    />
  );
}

export function AvatarBadge({
  className,
  ...props
}: ComponentProps<"span">): ReactElement {
  return (
    <span
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex select-none items-center justify-center",
        "rounded-full bg-primary text-primary-foreground ring-2 ring-background",
        "[&>svg]:size-2",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5",
        "group-data-[size=lg]/avatar:size-3",
        className
      )}
      data-slot="avatar-badge"
      {...props}
    />
  );
}

const avatarGroupVariants = cva("flex", {
  defaultVariants: { orientation: "horizontal" },
  variants: {
    orientation: {
      horizontal: "flex-row items-center -space-x-1",
      vertical: "flex-col items-start -space-y-1",
    },
  },
});

interface AvatarGroupProps
  extends ComponentProps<"div">,
    VariantProps<typeof avatarGroupVariants>,
    useRender.ComponentProps<"div"> {
  max?: number;
  renderOverflow?: (count: number) => ReactNode;
  reverse?: boolean;
  size?: number;
}

export function AvatarGroup(props: AvatarGroupProps) {
  const {
    orientation = "horizontal",
    size = 40,
    max,
    reverse = false,
    renderOverflow,
    className,
    children,
    render,
    ...rootProps
  } = props;

  const childrenArray = Children.toArray(children).filter(isValidElement);
  const itemCount = childrenArray.length;
  const shouldTruncate = max && itemCount > max;
  const visibleSlots = max ? max - 1 : itemCount;
  const visibleItems = shouldTruncate
    ? childrenArray.slice(0, visibleSlots)
    : childrenArray;
  const overflowCount = shouldTruncate ? itemCount - visibleSlots : 0;
  const totalRenderedItems = shouldTruncate ? max : itemCount;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: (
          <>
            {visibleItems.map((child, index) => (
              <AvatarGroupItem
                child={child}
                index={index}
                itemCount={totalRenderedItems}
                key={index}
                orientation={orientation}
                reverse={reverse}
                size={size}
              />
            ))}
            {shouldTruncate && (
              <AvatarGroupItem
                child={
                  renderOverflow ? (
                    renderOverflow(overflowCount)
                  ) : (
                    <div className="inline-flex size-full items-center justify-center rounded-full bg-muted font-medium text-muted-foreground text-xs">
                      +{overflowCount}
                    </div>
                  )
                }
                index={visibleItems.length}
                itemCount={totalRenderedItems}
                key="overflow"
                orientation={orientation}
                reverse={reverse}
                size={size}
              />
            )}
          </>
        ),
        className: cn(avatarGroupVariants({ className, orientation })),
      },
      rootProps
    ),
    render,
    state: {
      orientation,
      slot: "avatar-group",
    },
  });
}

type AvatarGroupItemProps = {
  child: ReactNode;
  index: number;
  itemCount: number;
  orientation: VariantProps<typeof avatarGroupVariants>["orientation"];
  reverse: boolean;
  size: number;
};

function AvatarGroupItem(props: AvatarGroupItemProps) {
  const { child, index, size, orientation, reverse, itemCount } = props;

  const shouldMask = reverse ? index < itemCount - 1 : index > 0;

  let maskImage = "";
  if (shouldMask) {
    const maskRadius = size / 2;
    const maskOffset = size / 4 + size / 10;
    const offset = reverse ? size + maskOffset : -maskOffset;
    const [cx, cy] =
      orientation === "vertical"
        ? ["50%", `${offset}px`]
        : [`${offset}px`, "50%"];
    maskImage = `radial-gradient(circle ${maskRadius}px at ${cx} ${cy}, transparent 99%, white 100%)`;
  }

  const maskStyle: CSSProperties = {
    height: size,
    maskImage,
    width: size,
  };

  if (!isValidElement<ComponentProps<"div">>(child)) {
    return child;
  }

  return cloneElement(child, {
    className: cn("size-full shrink-0", child.props.className),
    style: {
      ...maskStyle,
      ...child.props.style,
    },
  });
}

export const AvatarPrimitive = _AvatarPrimitive;
