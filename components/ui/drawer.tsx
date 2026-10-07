"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Drawer as _DrawerPrimitive } from "@base-ui/react/drawer";
import { mergeProps } from "@base-ui/react/merge-props";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { useRender } from "@base-ui/react/use-render";
import { ChevronRightIcon, XIcon } from "lucide-react";
import type { Context, ReactElement } from "react";
import { createContext, useContext } from "react";

import { Button } from "~/ui/button";
import {
  triggerIcons,
  triggerIconsDim,
  triggerIconsStatic,
} from "~/ui/config/interaction";
import { ScrollArea } from "~/ui/scroll-area";

import { cn } from "~/lib/cn";

type DrawerPosition = "right" | "left" | "top" | "bottom";

const DrawerContext: Context<{ position: DrawerPosition }> = createContext<{
  position: DrawerPosition;
}>({
  position: "bottom",
});

const directionMap: Record<
  DrawerPosition,
  _DrawerPrimitive.Root.Props["swipeDirection"]
> = {
  bottom: "down",
  left: "left",
  right: "right",
  top: "up",
};

export const DrawerCreateHandle: typeof _DrawerPrimitive.createHandle =
  _DrawerPrimitive.createHandle;

export function Drawer({
  swipeDirection,
  position = "bottom",
  ...props
}: _DrawerPrimitive.Root.Props & {
  position?: DrawerPosition;
}): ReactElement {
  return (
    <DrawerContext.Provider value={{ position }}>
      <_DrawerPrimitive.Root
        swipeDirection={swipeDirection ?? directionMap[position]}
        {...props}
      />
    </DrawerContext.Provider>
  );
}

export const DrawerPortal: typeof _DrawerPrimitive.Portal =
  _DrawerPrimitive.Portal;

export function DrawerTrigger(
  props: _DrawerPrimitive.Trigger.Props
): ReactElement {
  return <_DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

export function DrawerClose(props: _DrawerPrimitive.Close.Props): ReactElement {
  return <_DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

export function DrawerSwipeArea({
  className,
  position: positionProp,
  ...props
}: _DrawerPrimitive.SwipeArea.Props & {
  position?: DrawerPosition;
}): ReactElement {
  const { position: contextPosition } = useContext(DrawerContext);
  const position = positionProp ?? contextPosition;

  return (
    <_DrawerPrimitive.SwipeArea
      className={cn(
        "fixed z-50 touch-none",
        position === "bottom" && "inset-x-0 bottom-0 h-8",
        position === "top" && "inset-x-0 top-0 h-8",
        position === "left" && "inset-y-0 left-0 w-8",
        position === "right" && "inset-y-0 right-0 w-8",
        className
      )}
      data-slot="drawer-swipe-area"
      {...props}
    />
  );
}

export function DrawerBackdrop({
  className,
  ...props
}: _DrawerPrimitive.Backdrop.Props): ReactElement {
  return (
    <_DrawerPrimitive.Backdrop
      className={cn(
        // Layout & Size
        "fixed inset-0 z-50 supports-[-webkit-touch-callout:none]:absolute",
        // Shape & Border
        "bg-overlay opacity-[calc(1-var(--drawer-swipe-progress))] backdrop-blur-sm",
        // Transitions
        "transition-opacity duration-400 ease-soft",
        // Data variants
        "data-ending-style:opacity-0 data-starting-style:opacity-0",
        "data-ending-style:duration-[calc(var(--drawer-swipe-strength)*0.4s)] data-swiping:duration-0",
        className
      )}
      data-slot="drawer-backdrop"
      {...props}
    />
  );
}

export function DrawerViewport({
  className,
  position,
  variant = "default",
  ...props
}: _DrawerPrimitive.Viewport.Props & {
  position?: DrawerPosition;
  variant?: "default" | "straight" | "inset";
}): ReactElement {
  return (
    <_DrawerPrimitive.Viewport
      className={cn(
        "fixed inset-0 z-50 [--bleed:--spacing(12)] [--inset:--spacing(0)]",
        "touch-none",
        position === "bottom" && "grid grid-rows-[1fr_auto] pt-12",
        position === "top" && "grid grid-rows-[auto_1fr] pb-12",
        position === "left" && "flex justify-start",
        position === "right" && "flex justify-end",
        variant === "inset" && "px-(--inset) sm:[--inset:--spacing(4)]",
        variant === "inset" && position !== "bottom" && "pt-(--inset)",
        variant === "inset" && position !== "top" && "pb-(--inset)",
        className
      )}
      data-slot="drawer-viewport"
      {...props}
    />
  );
}

export function DrawerPopup({
  className,
  children,
  showCloseButton = false,
  position: positionProp,
  variant = "default",
  showBar = false,
  portalProps,
  ...props
}: _DrawerPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  position?: DrawerPosition;
  variant?: "default" | "straight" | "inset";
  showBar?: boolean;
  portalProps?: _DrawerPrimitive.Portal.Props;
}): ReactElement {
  const { position: contextPosition } = useContext(DrawerContext);
  const position = positionProp ?? contextPosition;

  return (
    <DrawerPortal {...portalProps}>
      <DrawerBackdrop />
      <DrawerViewport position={position} variant={variant}>
        <_DrawerPrimitive.Popup
          className={cn(
            // Layout & Size
            "relative flex max-h-full min-h-0 w-full min-w-0 flex-col",
            // Shape & Border
            "bg-popover shadow-lg outline-none",
            // Typography
            "text-popover-foreground",
            // Transitions
            "transition-[transform,box-shadow,height,background-color] duration-400",
            "ease-soft will-change-transform",
            // Pseudo-elements
            "surface-glow before:pointer-events-none before:absolute before:inset-0",
            "after:pointer-events-none after:absolute after:bg-popover",
            // Data variants
            "data-swiping:select-none data-nested-drawer-open:overflow-hidden",
            "data-nested-drawer-open:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(5%*(var(--nested-drawers)-var(--stack-progress))))]",
            "data-ending-style:shadow-transparent data-starting-style:shadow-transparent",
            "data-ending-style:duration-[calc(var(--drawer-swipe-strength)*0.4s)]",
            // Theme variants
            "not-dark:bg-clip-padding",
            // Layout & Size
            "[--peek:calc(--spacing(6)-1px)]",
            "[--scale-base:calc(max(0,1-(var(--nested-drawers)*var(--stack-step))))]",
            "[--scale:clamp(0,calc(var(--scale-base)+(var(--stack-step)*var(--stack-progress))),1)]",
            "[--shrink:calc(1-var(--scale))]",
            "[--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))]",
            "[--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-step:0.05]",
            "touch-none",
            position === "bottom" &&
              "transform-[translateY(calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y)))] data-ending-style:transform-[translateY(calc(100%+env(safe-area-inset-bottom,0px)+var(--inset)))] data-starting-style:transform-[translateY(calc(100%+env(safe-area-inset-bottom,0px)+var(--inset)))] row-start-2 -mb-[max(0,calc(var(--drawer-snap-point-offset,0)+clamp(0,1,var(--drawer-snap-point-offset,0)/1px)*var(--drawer-swipe-movement-y,0)))] border-t pb-[max(0px,calc(env(safe-area-inset-bottom,0px)+var(--drawer-snap-point-offset,0px)+clamp(0,1,var(--drawer-snap-point-offset,0px)/1px)*var(--drawer-swipe-movement-y,0px)))] not-data-starting-style:not-data-ending-style:transition-[transform,box-shadow,height,background-color,margin,padding] after:inset-x-0 after:top-full after:h-(--bleed) has-data-[slot=drawer-bar]:pt-2 data-ending-style:mb-0 data-starting-style:mb-0 data-ending-style:pb-0 data-starting-style:pb-0",
            position === "top" &&
              "data-starting-style:transform-[translateY(calc(-100%-var(--inset)))] data-ending-style:transform-[translateY(calc(-100%-var(--inset)))] transform-[translateY(var(--drawer-swipe-movement-y))] border-b after:inset-x-0 after:bottom-full after:h-(--bleed) has-data-[slot=drawer-bar]:pb-2",
            position === "left" &&
              "data-starting-style:transform-[translateX(calc(-100%-var(--inset)))] data-ending-style:transform-[translateX(calc(-100%-var(--inset)))] transform-[translateX(var(--drawer-swipe-movement-x))] w-fill-safe max-w-md border-e after:inset-e-full after:inset-y-0 after:w-(--bleed) has-data-[slot=drawer-bar]:pe-2",
            position === "right" &&
              "transform-[translateX(var(--drawer-swipe-movement-x))] data-ending-style:transform-[translateX(calc(100%+var(--inset)))] data-starting-style:transform-[translateX(calc(100%+var(--inset)))] col-start-2 w-fill-safe max-w-md border-s after:inset-s-full after:inset-y-0 after:w-(--bleed) has-data-[slot=drawer-bar]:ps-2",
            variant !== "straight" &&
              cn(
                position === "bottom" && "rounded-t-2xl",
                position === "top" &&
                  "rounded-b-2xl **:data-[slot=drawer-footer]:rounded-b-inset-2xl",
                position === "left" &&
                  "rounded-e-2xl **:data-[slot=drawer-footer]:rounded-ee-inset-2xl",
                position === "right" &&
                  "rounded-s-2xl **:data-[slot=drawer-footer]:rounded-es-inset-2xl"
              ),
            variant === "default" &&
              cn(
                position === "bottom" && "before:rounded-t-inset-2xl",
                position === "top" && "before:rounded-b-inset-2xl",
                position === "left" && "before:rounded-e-inset-2xl",
                position === "right" && "before:rounded-s-inset-2xl"
              ),
            variant === "inset" &&
              "before:hidden sm:rounded-2xl sm:border sm:after:bg-transparent sm:before:rounded-inset-2xl sm:**:data-[slot=drawer-footer]:rounded-b-inset-2xl",
            variant === "straight" && "[--stack-step:0]",
            (position === "bottom" || position === "top") &&
              "h-(--drawer-height,auto) [--height:max(0px,calc(var(--drawer-frontmost-height,var(--drawer-height))))] data-nested-drawer-open:h-(--height)",
            position === "bottom" &&
              "data-nested-drawer-open:transform-[translateY(calc(var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--shrink)*var(--height))))_scale(var(--scale))] origin-[50%_calc(100%-var(--inset))]",
            position === "top" &&
              "data-nested-drawer-open:transform-[translateY(calc(var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--shrink)*var(--height))))_scale(var(--scale))] origin-[50%_var(--inset)]",
            position === "left" &&
              "data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)))_scale(var(--scale))] origin-right",
            position === "right" &&
              "data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)))_scale(var(--scale))] origin-left",
            className
          )}
          data-slot="drawer-popup"
          {...props}
        >
          {children}
          {showCloseButton && (
            <_DrawerPrimitive.Close
              aria-label="Close"
              className="absolute inset-e-2 top-2"
              render={<Button variant="ghost" />}
            >
              <XIcon />
            </_DrawerPrimitive.Close>
          )}
          {showBar && <DrawerBar />}
        </_DrawerPrimitive.Popup>
      </DrawerViewport>
    </DrawerPortal>
  );
}

export function DrawerHeader({
  className,
  allowSelection = false,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  allowSelection?: boolean;
}): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "flex flex-col gap-2 p-6 in-[[data-slot=drawer-popup]:has([data-slot=drawer-panel])]:pb-3",
      // Responsive
      "max-sm:pb-4",
      !allowSelection && "cursor-default",
      className
    ),
    "data-slot": "drawer-header",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render: allowSelection ? <DrawerContent render={render} /> : render,
  });
}

export function DrawerFooter({
  className,
  variant = "default",
  allowSelection = true,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  variant?: "default" | "bare";
  allowSelection?: boolean;
}): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "flex flex-col-reverse gap-2 px-6 pb-(--safe-area-inset-bottom,0px)",
      // Responsive
      "sm:flex-row sm:justify-end",
      !allowSelection && "cursor-default",
      variant === "default" && "border-t bg-muted/70 pt-4 pb-safe-4",
      variant === "bare" &&
        "in-[[data-slot=drawer-popup]:has([data-slot=drawer-panel])]:pt-3 pt-4 pb-safe-6",
      className
    ),
    "data-slot": "drawer-footer",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render: allowSelection ? <DrawerContent render={render} /> : render,
  });
}

export function DrawerTitle({
  className,
  ...props
}: _DrawerPrimitive.Title.Props): ReactElement {
  return (
    <_DrawerPrimitive.Title
      className={cn(
        "font-heading font-semibold text-xl leading-none",
        className
      )}
      data-slot="drawer-title"
      {...props}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: _DrawerPrimitive.Description.Props): ReactElement {
  return (
    <_DrawerPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="drawer-description"
      {...props}
    />
  );
}

export function DrawerPanel({
  className,
  scrollFade = true,
  scrollable = true,
  allowSelection = true,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  scrollFade?: boolean;
  scrollable?: boolean;
  allowSelection?: boolean;
}): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "p-6 in-[[data-slot=drawer-popup]:has([data-slot=drawer-header])]:pt-1",
      "in-[[data-slot=drawer-popup]:has([data-slot=drawer-footer]:not(.border-t))]:pb-1",
      !allowSelection && "cursor-default",
      className
    ),
    "data-slot": "drawer-panel",
  };

  const content = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render: allowSelection ? <DrawerContent render={render} /> : render,
  });

  if (scrollable) {
    return (
      <ScrollArea className="touch-auto" scrollFade={scrollFade}>
        {content}
      </ScrollArea>
    );
  }

  return content;
}

export function DrawerBar({
  className,
  position: positionProp,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  position?: DrawerPosition;
}): ReactElement {
  const { position: contextPosition } = useContext(DrawerContext);
  const position = positionProp ?? contextPosition;
  const horizontal = position === "left" || position === "right";
  const defaultProps = {
    "aria-hidden": true as const,
    className: cn(
      // Layout & Size
      "absolute flex touch-none items-center justify-center p-3",
      // Pseudo-elements
      "before:rounded-full before:bg-input",
      horizontal
        ? "inset-y-0 before:h-12 before:w-1"
        : "inset-x-0 before:h-1 before:w-12",
      position === "top" && "bottom-0",
      position === "bottom" && "top-0",
      position === "left" && "right-0",
      position === "right" && "left-0",
      className
    ),
    "data-slot": "drawer-bar",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export const DrawerContent: typeof _DrawerPrimitive.Content =
  _DrawerPrimitive.Content;

export function DrawerMenu({
  className,
  render,
  ...props
}: useRender.ComponentProps<"nav">): ReactElement {
  const defaultProps = {
    className: cn("-m-2 flex flex-col", className),
    "data-slot": "drawer-menu",
  };

  return useRender({
    defaultTagName: "nav",
    props: mergeProps<"nav">(defaultProps, props),
    render,
  });
}

export function DrawerMenuItem({
  className,
  variant = "default",
  render,
  disabled,
  ...props
}: useRender.ComponentProps<"button"> & {
  variant?: "default" | "destructive";
}): ReactElement {
  const defaultProps = {
    className: cn(
      // Layout & Size
      "flex min-h-9 w-full select-none items-center gap-2 px-2 py-1",
      // Shape & Border
      "rounded-sm outline-none",
      // Typography
      "text-base text-foreground",
      // Hover state
      "hover:bg-accent hover:text-accent-foreground",
      // Disabled state
      "disabled:disabled-state",
      // Data variants
      "data-[variant=destructive]:text-destructive-foreground",
      // Child selectors
      "[&>svg:not([class*='opacity-'])]:opacity-80 [&>svg:not([class*='size-'])]:size-4.5",
      "sm:[&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none",
      "[&>svg]:shrink-0",
      // Responsive
      "sm:min-h-8 sm:text-sm",
      className
    ),
    "data-slot": "drawer-menu-item",
    "data-variant": variant,
    disabled,
    type: "button" as const,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}

export function DrawerMenuSeparator({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): ReactElement {
  const defaultProps = {
    className: cn("mx-2 my-1 h-px bg-border", className),
    "data-slot": "drawer-menu-separator",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function DrawerMenuGroup({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): ReactElement {
  const defaultProps = {
    className: cn("flex flex-col", className),
    "data-slot": "drawer-menu-group",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function DrawerMenuGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): ReactElement {
  const defaultProps = {
    className: cn(
      "px-2 py-1.5 font-medium text-muted-foreground text-xs",
      className
    ),
    "data-slot": "drawer-menu-group-label",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function DrawerMenuTrigger({
  className,
  children,
  ...props
}: _DrawerPrimitive.Trigger.Props): ReactElement {
  return (
    <DrawerTrigger
      className={cn(
        // Layout & Size
        "flex min-h-9 w-full select-none items-center gap-2 px-2 py-1",
        // Shape & Border
        "rounded-sm outline-none",
        // Typography
        "text-base text-foreground",
        // Hover state
        "hover:bg-accent hover:text-accent-foreground",
        // Child selectors
        triggerIcons,
        triggerIconsStatic,
        // Responsive
        "sm:min-h-8 sm:text-sm",
        className
      )}
      data-slot="drawer-menu-trigger"
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto -me-0.5 opacity-80" />
    </DrawerTrigger>
  );
}

export function DrawerMenuCheckboxItem({
  className,
  children,
  checked,
  defaultChecked,
  onCheckedChange,
  variant = "default",
  disabled,
  render,
  ...props
}: CheckboxPrimitive.Root.Props & {
  variant?: "default" | "switch";
  render?: ReactElement;
}): ReactElement {
  return (
    <CheckboxPrimitive.Root
      checked={checked}
      className={cn(
        // Layout & Size
        "grid min-h-9 w-full select-none items-center gap-2 px-2 py-1",
        // Shape & Border
        "rounded-sm outline-none",
        // Typography
        "text-base text-foreground",
        // Hover state
        "hover:bg-accent hover:text-accent-foreground",
        // Disabled state
        "data-disabled:disabled-state",
        // Child selectors
        triggerIcons,
        triggerIconsStatic,
        triggerIconsDim,
        // Responsive
        "sm:min-h-8 sm:text-sm",
        variant === "switch"
          ? "grid-cols-[1fr_auto] gap-4 pe-1.5"
          : "grid-cols-[1rem_1fr] pe-4",
        className
      )}
      data-slot="drawer-menu-checkbox-item"
      defaultChecked={defaultChecked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      render={render}
      {...props}
    >
      {variant === "switch" ? (
        <>
          <span className="col-start-1">{children}</span>
          <CheckboxPrimitive.Indicator
            className={cn(
              // Layout & Size
              "inset-shadow-(--shadow-glow) col-start-2 inline-flex",
              "h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0 items-center p-px",
              // Shape & Border
              "rounded-full outline-none",
              // Transitions
              "transition-[background-color,box-shadow] duration-200",
              // Checked state
              "data-checked:bg-primary",
              // Focus state
              "focus-visible:focus-ring",
              // Disabled state
              "data-disabled:disabled-state",
              // Data variants
              "data-unchecked:bg-input",
              // Responsive
              "sm:[--thumb-size:--spacing(3)]",
              // Layout & Size
              "[--thumb-size:--spacing(4)]"
            )}
            keepMounted
          >
            <span
              className={cn(
                // Layout & Size
                "pointer-events-none block aspect-square h-full",
                "in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:origin-[var(--thumb-size)_50%]",
                "origin-left",
                "in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:translate-x-[calc(var(--thumb-size)-4px)]",
                "in-[[data-slot=drawer-menu-checkbox-item]:active]:not-data-disabled:scale-x-110",
                // Shape & Border
                "in-[[data-slot=drawer-menu-checkbox-item]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.10)]",
                "rounded-(--thumb-size) bg-background shadow-sm",
                // Transitions
                "will-change-transform",
                // Transitions
                "[transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s]"
              )}
            />
          </CheckboxPrimitive.Indicator>
        </>
      ) : (
        <>
          <CheckboxPrimitive.Indicator className="col-start-1">
            <svg
              fill="none"
              height="24"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
            </svg>
          </CheckboxPrimitive.Indicator>
          <span className="col-start-2">{children}</span>
        </>
      )}
    </CheckboxPrimitive.Root>
  );
}

export function DrawerMenuRadioGroup({
  className,
  ...props
}: RadioGroupPrimitive.Props): ReactElement {
  return (
    <RadioGroupPrimitive
      className={cn("flex flex-col", className)}
      data-slot="drawer-menu-radio-group"
      {...props}
    />
  );
}

export function DrawerMenuRadioItem({
  className,
  children,
  value,
  disabled,
  render,
  ...props
}: RadioPrimitive.Root.Props & {
  value: string;
  render?: ReactElement;
}): ReactElement {
  return (
    <RadioPrimitive.Root
      className={cn(
        // Layout & Size
        "grid min-h-9 w-full select-none items-center gap-2 px-2 py-1",
        // Shape & Border
        "rounded-sm outline-none",
        // Typography
        "text-base text-foreground",
        // Hover state
        "hover:bg-accent hover:text-accent-foreground",
        // Disabled state
        "data-disabled:disabled-state",
        // Child selectors
        triggerIcons,
        triggerIconsStatic,
        triggerIconsDim,
        // Responsive
        "sm:min-h-8 sm:text-sm",
        "grid-cols-[1rem_1fr] items-center pe-4",
        className
      )}
      data-slot="drawer-menu-radio-item"
      disabled={disabled}
      render={render}
      value={value}
      {...props}
    >
      <RadioPrimitive.Indicator className="col-start-1">
        <svg
          fill="none"
          height="24"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
        </svg>
      </RadioPrimitive.Indicator>
      <span className="col-start-2">{children}</span>
    </RadioPrimitive.Root>
  );
}
export const DrawerPrimitive = _DrawerPrimitive;
