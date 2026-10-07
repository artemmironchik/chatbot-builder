"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import {
  Children,
  type ComponentProps,
  type ComponentRef,
  type CSSProperties,
  createContext,
  type Dispatch,
  isValidElement,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type SetStateAction,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "~/lib/cn";

interface ItemDimension {
  itemId: number;
  size: number;
}

type Side = "top" | "bottom";

function getDataState(isExpanded: boolean) {
  return isExpanded ? "expanded" : "collapsed";
}

interface StackContextValue {
  childrenCount: number;
  dimensions: ItemDimension[];
  expandedItemCount: number;
  expandOnHover: boolean;
  gap: number;
  isExpanded: boolean;
  isInteracting: boolean;
  itemCount: number;
  offset: number;
  scale: number;
  setDimensions: Dispatch<SetStateAction<ItemDimension[]>>;
  side: Side;
}

const StackContext = createContext<StackContextValue | null>(null);

function useStackContext(consumerName: string) {
  const context = useContext(StackContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`Stack\``);
  }
  return context;
}

export interface StackProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  expandedItemCount?: number;
  expandOnHover?: boolean;
  gap?: number;
  itemCount?: number;
  offset?: number;
  scale?: number;
  side?: Side;
}

export function Stack(props: StackProps) {
  const {
    side = "bottom",
    itemCount = 3,
    expandedItemCount,
    gap = 8,
    scale = 0.05,
    offset = 10,
    className,
    children,
    style,
    onMouseEnter: onMouseEnterProp,
    onMouseLeave: onMouseLeaveProp,
    onMouseMove: onMouseMoveProp,
    onPointerDown: onPointerDownProp,
    onPointerUp: onPointerUpProp,
    expandOnHover = false,
    render,
    ...rootProps
  } = props;

  const [isExpanded, setIsExpanded] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [dimensions, setDimensions] = useState<ItemDimension[]>([]);

  const childrenArray = Children.toArray(children).filter(isValidElement);
  const childrenCount = childrenArray.length;

  const effectiveExpandedItemCount = expandedItemCount ?? childrenCount;

  function onMouseEnter(event: ReactMouseEvent<HTMLDivElement>) {
    onMouseEnterProp?.(event);
    if (event.defaultPrevented) return;

    if (expandOnHover) {
      setIsExpanded(true);
    }
  }

  function onMouseMove(event: ReactMouseEvent<HTMLDivElement>) {
    onMouseMoveProp?.(event);
    if (event.defaultPrevented) return;

    if (expandOnHover) {
      setIsExpanded(true);
    }
  }

  function onMouseLeave(event: ReactMouseEvent<HTMLDivElement>) {
    onMouseLeaveProp?.(event);
    if (event.defaultPrevented) return;

    if (expandOnHover && !isInteracting) {
      setIsExpanded(false);
    }
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    onPointerDownProp?.(event);
    if (event.defaultPrevented) return;

    setIsInteracting(true);
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    onPointerUpProp?.(event);
    if (event.defaultPrevented) return;

    setIsInteracting(false);
  }

  const contextValue: StackContextValue = {
    childrenCount,
    dimensions,
    expandedItemCount: effectiveExpandedItemCount,
    expandOnHover,
    gap,
    isExpanded,
    isInteracting,
    itemCount,
    offset,
    scale,
    setDimensions,
    side,
  };

  const frontHeight = dimensions.find((d) => d.itemId === 0)?.size ?? 0;
  const visibleCount = Math.min(childrenCount, itemCount);
  const expandedVisibleCount = Math.min(
    childrenCount,
    effectiveExpandedItemCount
  );

  const containerHeight = (() => {
    if (frontHeight === 0) return;
    if (isExpanded) {
      return (
        dimensions
          .filter((d) => d.itemId < expandedVisibleCount)
          .reduce((sum, d) => sum + d.size, 0) +
        Math.max(0, expandedVisibleCount - 1) * gap
      );
    }
    return side === "bottom"
      ? frontHeight + Math.max(0, visibleCount - 1) * offset
      : frontHeight;
  })();

  return (
    <StackContext.Provider value={contextValue}>
      {useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(
          {
            children: childrenArray.map((child, index) => (
              <StackItemWrapper index={index} key={index}>
                {child}
              </StackItemWrapper>
            )),
            className: cn(
              "relative w-full transition-[height] duration-300 ease-out",
              className
            ),
            onMouseEnter,
            onMouseLeave,
            onMouseMove,
            onPointerDown,
            onPointerUp,
            style: {
              "--gap": `${gap}px`,
              "--offset": `${offset}px`,
              "--scale": scale,
              height: containerHeight,
              ...style,
            } as CSSProperties,
          },
          rootProps
        ),
        render,
        state: {
          slot: "stack",
          state: getDataState(isExpanded),
        },
      })}
    </StackContext.Provider>
  );
}

const stackItemWrapperVariants = cva(
  "absolute w-full transition-[translate,scale] duration-300 ease-out",
  {
    variants: {
      isExpanded: {
        false: "",
        true: "after:h-[calc(var(--gap)+1px)]",
      },
      isVisible: {
        false: "pointer-events-none",
        true: "",
      },
      side: {
        bottom: [
          "top-0 left-0 origin-top",
          "translate-y-[var(--translate)] scale-[var(--item-scale)]",
          "after:absolute after:top-full after:left-0 after:w-full after:content-['']",
        ],
        top: [
          "top-0 left-0 origin-top",
          "translate-y-[calc(var(--translate)*-1)] scale-[var(--item-scale)]",
          "after:absolute after:top-full after:left-0 after:w-full after:content-['']",
        ],
      },
    },
  }
);

type StackItemWrapperElement = ComponentRef<typeof StackItemWrapper>;

interface StackItemWrapperProps extends ComponentProps<"div"> {
  index: number;
}

function StackItemWrapper(props: StackItemWrapperProps) {
  const { children, className, index, style, ...itemProps } = props;

  const {
    side,
    childrenCount,
    itemCount,
    expandedItemCount,
    gap,
    scale,
    offset,
    isExpanded,
    dimensions,
    setDimensions,
  } = useStackContext("StackItemWrapper");

  const itemRef = useRef<StackItemWrapperElement>(null);

  const isFront = index === 0;
  const isVisible = isExpanded ? index < expandedItemCount : index < itemCount;

  useEffect(() => {
    const itemNode = itemRef.current;
    if (itemNode) {
      const rect = itemNode.getBoundingClientRect();
      const measuredHeight = rect.height;
      const currentScale = 1 - index * scale;
      const naturalHeight = measuredHeight / currentScale;

      setDimensions((d) => {
        const existing = d.find((item) => item.itemId === index);
        if (!existing) {
          return [...d, { itemId: index, size: naturalHeight }];
        }
        return d;
      });
    }
  }, [index, scale, setDimensions]);

  const itemsSizeBefore = dimensions.reduce((prev, curr) => {
    if (curr.itemId >= index) return prev;
    return prev + curr.size;
  }, 0);

  const itemScale = isExpanded ? 1 : 1 - index * scale;
  const translateValue = isExpanded
    ? index * gap + itemsSizeBefore
    : index * offset;
  const zIndex = childrenCount - index;

  const opacity = isVisible ? (isExpanded ? 1 : 1 - index * 0.15) : 0;

  if (!isValidElement(children)) {
    return children;
  }

  return (
    <div
      className={cn(
        stackItemWrapperVariants({ className, isExpanded, isVisible, side })
      )}
      data-expanded={isExpanded ? "" : undefined}
      data-front={isFront ? "" : undefined}
      data-index={index}
      data-slot="stack-item-wrapper"
      data-visible={isVisible ? "" : undefined}
      ref={itemRef}
      style={
        {
          "--item-scale": itemScale,
          "--translate": `${translateValue}px`,
          opacity,
          zIndex,
          ...style,
        } as CSSProperties
      }
      {...itemProps}
    >
      {children}
    </div>
  );
}

interface StackItemProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function StackItem(props: StackItemProps) {
  const { render, className, ...itemProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "rounded-lg border bg-card p-4 shadow-sm transition-shadow duration-200 hover:shadow-md",
          className
        ),
      },
      itemProps
    ),
    render,
    state: {
      slot: "stack-item",
    },
  });
}
