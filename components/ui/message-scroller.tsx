"use client";

import {
  MessageScroller as _MessageScrollerPrimitive,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from "@shadcn/react/message-scroller";
import { ArrowDownIcon } from "lucide-react";
import type { ComponentProps, ReactElement } from "react";

import { Button, type ButtonProps } from "~/ui/button";

import { cn } from "~/lib/cn";

// Intentionally a bare pass-through: the Provider takes config only, never
// renders DOM, so there is no class or `data-slot` to add. It exists so the
// whole family imports from `~/ui/message-scroller` rather than making
// consumers reach through `MessageScrollerPrimitive` for this one part.
export function MessageScrollerProvider(
  props: ComponentProps<typeof _MessageScrollerPrimitive.Provider>
): ReactElement {
  return <_MessageScrollerPrimitive.Provider {...props} />;
}

export function MessageScroller({
  className,
  ...props
}: ComponentProps<typeof _MessageScrollerPrimitive.Root>): ReactElement {
  return (
    <_MessageScrollerPrimitive.Root
      className={cn(
        "group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden",
        className
      )}
      data-slot="message-scroller"
      {...props}
    />
  );
}

export function MessageScrollerViewport({
  className,
  ...props
}: ComponentProps<typeof _MessageScrollerPrimitive.Viewport>): ReactElement {
  return (
    <_MessageScrollerPrimitive.Viewport
      className={cn(
        "size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain contain-content",
        className
      )}
      data-slot="message-scroller-viewport"
      {...props}
    />
  );
}

export function MessageScrollerContent({
  className,
  ...props
}: ComponentProps<typeof _MessageScrollerPrimitive.Content>): ReactElement {
  return (
    <_MessageScrollerPrimitive.Content
      className={cn("flex h-max min-h-full flex-col gap-6", className)}
      data-slot="message-scroller-content"
      {...props}
    />
  );
}

export function MessageScrollerItem({
  className,
  scrollAnchor = false,
  ...props
}: ComponentProps<typeof _MessageScrollerPrimitive.Item>): ReactElement {
  return (
    <_MessageScrollerPrimitive.Item
      className={cn(
        "min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]",
        className
      )}
      data-slot="message-scroller-item"
      scrollAnchor={scrollAnchor}
      {...props}
    />
  );
}

export function MessageScrollerButton({
  children,
  className,
  direction = "end",
  render,
  size = "sm",
  variant = "secondary",
  ...props
}: ComponentProps<typeof _MessageScrollerPrimitive.Button> &
  Pick<ButtonProps, "variant" | "size">): ReactElement {
  return (
    <_MessageScrollerPrimitive.Button
      className={cn(
        // Layout & Size
        "absolute left-1/2 -translate-x-1/2",
        // Transitions
        "transition-[translate,scale,opacity] duration-200",
        // State — fill/border/hover deliberately omitted: this renders through
        // `~/ui/button`, so its `variant` owns them. Upstream hardcoded
        // `bg-background`/`hover:bg-muted`, which overrode the variant.
        "data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0",
        // Exit keeps its own ease-in curve — `ease-soft` decelerates, which
        // reads as the button hesitating on the way out.
        "data-[active=false]:duration-400 data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)]",
        "data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-soft",
        "data-[direction=end]:data-[active=false]:translate-y-full data-[direction=end]:bottom-4",
        "data-[direction=start]:data-[active=false]:-translate-y-full data-[direction=start]:top-4",
        // State — RTL flips the centering offset's direction.
        "rtl:translate-x-1/2",
        // Compound selectors
        "data-[direction=start]:[&_svg]:rotate-180",
        className
      )}
      data-direction={direction}
      data-size={size}
      data-slot="message-scroller-button"
      data-variant={variant}
      direction={direction}
      render={render ?? <Button size={size} variant={variant} />}
      {...props}
    >
      {children ?? (
        <>
          <ArrowDownIcon />
          <span className="sr-only">
            {direction === "end" ? "Scroll to end" : "Scroll to start"}
          </span>
        </>
      )}
    </_MessageScrollerPrimitive.Button>
  );
}

// Re-exported from `@shadcn/react/message-scroller` so consumers import the
// hooks from the same module as the components — the same escape-hatch carve-out
// the repo makes for `AvatarPrimitive`, not a barrel file.
export {
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
};

export const MessageScrollerPrimitive = _MessageScrollerPrimitive;
