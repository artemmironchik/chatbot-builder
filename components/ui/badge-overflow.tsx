"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  Fragment,
  type ReactNode,
  type Ref,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";

import { cn } from "~/lib/cn";

interface GetBadgeLabel<T> {
  /**
   * Callback that returns a label string for each badge item.
   * Optional for primitive arrays (strings, numbers), required for object arrays.
   * @example getBadgeLabel={(item) => item.name}
   */
  getBadgeLabel: (item: T) => string;
}

type BadgeOverflowProps<T = string> = ComponentProps<"div"> &
  useRender.ComponentProps<"div"> &
  (T extends object ? GetBadgeLabel<T> : Partial<GetBadgeLabel<T>>) & {
    items: T[];
    lineCount?: number;
    renderBadge: (item: T, label: string) => ReactNode;
    renderOverflow?: (count: number) => ReactNode;
  };

export function BadgeOverflow<T = string>(
  props: BadgeOverflowProps<T>
): ReactNode {
  const {
    items,
    getBadgeLabel: getBadgeLabelProp,
    lineCount = 1,
    renderBadge,
    renderOverflow,
    render,
    className,
    style,
    ref,
    ...rootProps
  } = props;

  // kept: identity stability — used as dep of measure useLayoutEffect
  const getBadgeLabel = useCallback(
    (item: T): string => {
      if (typeof item === "object" && !getBadgeLabelProp) {
        throw new Error(
          "`getBadgeLabel` is required when using array of objects"
        );
      }
      return getBadgeLabelProp ? getBadgeLabelProp(item) : (item as string);
    },
    [getBadgeLabelProp]
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, rootRef) as Ref<HTMLDivElement>;
  const measureRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [badgeGap, setBadgeGap] = useState(4);
  const [badgeHeight, setBadgeHeight] = useState(20);
  const [overflowBadgeWidth, setOverflowBadgeWidth] = useState(40);
  const [isMeasured, setIsMeasured] = useState(false);
  const [badgeWidths, setBadgeWidths] = useState<Map<string, number>>(
    new Map()
  );

  useLayoutEffect(() => {
    if (!(rootRef.current && measureRef.current)) return;

    function measureContainer() {
      if (!(rootRef.current && measureRef.current)) return;

      const computedStyle = getComputedStyle(rootRef.current);

      const gapValue = computedStyle.gap;
      const gap = gapValue ? Number.parseFloat(gapValue) : 4;
      setBadgeGap(gap);

      const paddingLeft = Number.parseFloat(computedStyle.paddingLeft) || 0;
      const paddingRight = Number.parseFloat(computedStyle.paddingRight) || 0;
      const totalPadding = paddingLeft + paddingRight;

      const widthMap = new Map<string, number>();
      const measureChildren = measureRef.current.children;

      for (let i = 0; i < items.length; i++) {
        const child = measureChildren[i] as HTMLElement | undefined;
        if (child) {
          const label = getBadgeLabel(items[i] as T);
          widthMap.set(label, child.offsetWidth);
        }
      }
      setBadgeWidths(widthMap);

      const firstBadge = measureChildren[0] as HTMLElement | undefined;
      if (firstBadge) {
        setBadgeHeight(firstBadge.offsetHeight || 20);
      }

      const overflowChild = measureChildren[items.length] as
        | HTMLElement
        | undefined;

      if (overflowChild) {
        setOverflowBadgeWidth(overflowChild.offsetWidth || 40);
      }

      const width = rootRef.current.clientWidth - totalPadding;
      setContainerWidth(width);
      setIsMeasured(true);
    }

    measureContainer();

    const resizeObserver = new ResizeObserver(measureContainer);
    resizeObserver.observe(rootRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [items, getBadgeLabel]);

  const placeholderHeight =
    badgeHeight * lineCount + badgeGap * (lineCount - 1);

  const { visibleItems, hiddenCount } = (() => {
    if (!containerWidth || items.length === 0 || badgeWidths.size === 0) {
      return { hiddenCount: 0, visibleItems: items };
    }

    let currentLineWidth = 0;
    let currentLine = 1;
    const visible: T[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item) continue;

      const label = getBadgeLabel(item);
      const badgeWidth = badgeWidths.get(label);

      if (!badgeWidth) {
        // Skip items that haven't been measured yet
        continue;
      }

      const widthWithGap = badgeWidth + badgeGap;
      const isLastLine = currentLine === lineCount;
      const hasMoreItems = i < items.length - 1;

      const availableWidth =
        isLastLine && hasMoreItems
          ? containerWidth - overflowBadgeWidth - badgeGap
          : containerWidth;

      if (currentLineWidth + widthWithGap <= availableWidth) {
        currentLineWidth += widthWithGap;
        visible.push(item);
      } else if (currentLine < lineCount) {
        currentLine++;
        currentLineWidth = widthWithGap;
        visible.push(item);
      } else {
        // We're on the last line and this badge doesn't fit
        break;
      }
    }

    return {
      hiddenCount: Math.max(0, items.length - visible.length),
      visibleItems: visible,
    };
  })();

  const renderContent = (isMeasuredState: boolean) => {
    if (isMeasuredState) {
      return (
        <>
          {visibleItems.map((item, index) => (
            <Fragment key={index}>
              {renderBadge(item, getBadgeLabel(item))}
            </Fragment>
          ))}
          {hiddenCount > 0 &&
            (renderOverflow ? (
              renderOverflow(hiddenCount)
            ) : (
              <div className="inline-flex h-5 shrink-0 items-center rounded-md border px-1.5 font-semibold text-xs">
                +{hiddenCount}
              </div>
            ))}
        </>
      );
    }
    return items
      .slice(0, Math.min(items.length, lineCount * 3 - (lineCount > 1 ? 1 : 0)))
      .map((item, index) => (
        <Fragment key={index}>
          {renderBadge(item, getBadgeLabel(item))}
        </Fragment>
      ));
  };

  const Comp = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: renderContent(isMeasured),
        className: cn("flex flex-wrap", className),
        ref: composedRef,
        style: {
          gap: badgeGap,
          ...(isMeasured ? {} : { minHeight: placeholderHeight }),
          ...style,
        },
      },
      rootProps
    ),
    render,
    state: {
      slot: "badge-overflow",
    },
  });

  return (
    <>
      <div
        className="pointer-events-none invisible absolute flex flex-wrap"
        ref={measureRef}
        style={{ gap: badgeGap }}
      >
        {items.map((item, index) => (
          <Fragment key={index}>
            {renderBadge(item, getBadgeLabel(item))}
          </Fragment>
        ))}
        {renderOverflow ? (
          renderOverflow(99)
        ) : (
          <div className="inline-flex h-5 shrink-0 items-center rounded-md border px-1.5 font-semibold text-xs">
            +99
          </div>
        )}
      </div>
      {Comp}
    </>
  );
}
