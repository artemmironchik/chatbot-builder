"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  autoUpdate,
  flip,
  hide,
  limitShift,
  type Middleware,
  offset,
  arrow as onArrow,
  shift,
  useFloating,
} from "@floating-ui/react-dom";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import {
  type ComponentProps,
  type ReactElement,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as ReactDOM from "react-dom";

import { Button } from "~/ui/button";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { Align, Side } from "~/ui/lib/ui-types";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

import {
  ARROW_NAME,
  CLOSE_AUTO_FOCUS,
  CLOSE_NAME,
  DEFAULT_ALIGN_OFFSET,
  DEFAULT_SIDE_OFFSET,
  DEFAULT_SPOTLIGHT_PADDING,
  EVENT_OPTIONS,
  FOOTER_NAME,
  INTERACT_OUTSIDE,
  NEXT_NAME,
  OPPOSITE_SIDE,
  POINTER_DOWN_OUTSIDE,
  PORTAL_NAME,
  PREV_NAME,
  SKIP_NAME,
  STEP_NAME,
} from "./constants";
import {
  DefaultFooterContext,
  PortalContext,
  StepContext,
  StoreContext,
  TourContext,
  usePortalContext,
  useStepContext,
  useStore,
  useStoreContext,
  useTourContext,
} from "./context";
import { useFocusGuards, useFocusTrap } from "./focus";
import { useScrollLock } from "./scroll-lock";
import type {
  Boundary,
  CloseAutoFocusEvent,
  CloseElement,
  DivProps,
  FooterElement,
  InteractOutsideEvent,
  NextElement,
  OpenAutoFocusEvent,
  PointerDownOutsideEvent,
  PortalContextValue,
  PrevElement,
  ScrollOffset,
  SkipElement,
  StepContextValue,
  StepElement,
  Store,
  StoreState,
  TourContextValue,
} from "./types";
import {
  getDataState,
  getDefaultScrollBehavior,
  getPlacement,
  getSideAndAlignFromPlacement,
  getTargetElement,
  onScrollToElement,
  updateMask,
} from "./utils";

export interface TourProps extends DivProps {
  alignOffset?: number;
  autoScroll?: boolean;
  defaultOpen?: boolean;
  defaultValue?: number;
  dismissible?: boolean;
  modal?: boolean;
  onCloseAutoFocus?: (event: CloseAutoFocusEvent) => void;
  onComplete?: () => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onInteractOutside?: (event: InteractOutsideEvent) => void;
  onOpenAutoFocus?: (event: OpenAutoFocusEvent) => void;
  onOpenChange?: (open: boolean) => void;
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  onSkip?: () => void;
  onValueChange?: (step: number) => void;
  open?: boolean;
  scrollBehavior?: ScrollBehavior;
  scrollOffset?: ScrollOffset;
  sideOffset?: number;
  spotlightPadding?: number;
  stepFooter?: ReactElement;
  value?: number;
}

export function Tour(props: TourProps) {
  const {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    value: valueProp,
    defaultValue = 0,
    onValueChange,
    onComplete,
    onSkip,
    autoScroll = true,
    scrollBehavior = getDefaultScrollBehavior(),
    scrollOffset,
    onEscapeKeyDown,
    onPointerDownOutside,
    onInteractOutside,
    onOpenAutoFocus,
    onCloseAutoFocus,
    alignOffset = DEFAULT_ALIGN_OFFSET,
    sideOffset = DEFAULT_SIDE_OFFSET,
    spotlightPadding = DEFAULT_SPOTLIGHT_PADDING,
    dismissible = true,
    modal = true,
    stepFooter,
    render,
    ...rootProps
  } = props;

  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const prevOpenRef = useRef<boolean | undefined>(undefined);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  const stateRef = useLazyRef<StoreState>(() => ({
    maskPath: "",
    open: openProp ?? defaultOpen,
    spotlightRect: null,
    steps: [],
    value: valueProp ?? defaultValue,
  }));
  const listenersRef = useLazyRef<Set<() => void>>(() => new Set());
  const stepIdsMapRef = useLazyRef<Map<string, number>>(() => new Map());
  const stepIdCounterRef = useLazyRef(() => ({ current: 0 }));
  const propsRef = useAsRef({
    autoScroll,
    onCloseAutoFocus,
    onComplete,
    onEscapeKeyDown,
    onOpenChange,
    onSkip,
    onValueChange,
    scrollBehavior,
    scrollOffset,
    valueProp,
  });

  // kept: useSyncExternalStore store identity stability contract
  const store: Store = useMemo(
    () => ({
      addStep: (stepData) => {
        const id = `step-${stepIdCounterRef.current.current++}`;
        const index = stateRef.current.steps.length;
        stepIdsMapRef.current.set(id, index);
        stateRef.current.steps = [...stateRef.current.steps, stepData];
        store.notify();
        return { id, index };
      },
      getState: () => stateRef.current,
      notify: () => {
        for (const l of listenersRef.current) {
          l();
        }
      },
      removeStep: (id) => {
        const index = stepIdsMapRef.current.get(id);
        if (index === undefined) return;

        stateRef.current.steps = stateRef.current.steps.filter(
          (_, i) => i !== index
        );

        stepIdsMapRef.current.delete(id);

        for (const [stepId, stepIndex] of stepIdsMapRef.current.entries()) {
          if (stepIndex > index) {
            stepIdsMapRef.current.set(stepId, stepIndex - 1);
          }
        }

        store.notify();
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;
        const prevValue = stateRef.current.value;
        stateRef.current[key] = value;

        if (key === "open" && typeof value === "boolean") {
          propsRef.current.onOpenChange?.(value);

          if (value) {
            if (stateRef.current.steps.length > 0) {
              if (stateRef.current.value >= stateRef.current.steps.length) {
                store.setState("value", 0);
                return;
              }
            }
          } else if (
            stateRef.current.value <
            (stateRef.current.steps.length || 0) - 1
          ) {
            propsRef.current.onSkip?.();
          }
        } else if (key === "value" && typeof value === "number") {
          const prevStep = stateRef.current.steps[prevValue];
          const nextStep = stateRef.current.steps[value];

          prevStep?.onStepLeave?.();
          nextStep?.onStepEnter?.();

          if (value >= stateRef.current.steps.length) {
            propsRef.current.onComplete?.();

            if (propsRef.current.valueProp !== undefined) {
              propsRef.current.onValueChange?.(value);
            }

            store.setState("open", false);
            return;
          }

          if (propsRef.current.valueProp !== undefined) {
            propsRef.current.onValueChange?.(value);
            return;
          }

          propsRef.current.onValueChange?.(value);

          if (nextStep && propsRef.current.autoScroll) {
            const targetElement = getTargetElement(nextStep.target);
            if (targetElement) {
              onScrollToElement(
                targetElement,
                propsRef.current.scrollBehavior,
                propsRef.current.scrollOffset
              );
            }
          }
        }

        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [stateRef, listenersRef, stepIdsMapRef, stepIdCounterRef, propsRef]
  );

  const open = useStore((state) => state.open, store);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (open && event.key === "Escape") {
        if (propsRef.current.onEscapeKeyDown) {
          propsRef.current.onEscapeKeyDown(event);
          if (event.defaultPrevented) return;
        }
        store.setState("open", false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [store, open, propsRef]);

  useIsomorphicLayoutEffect(() => {
    const wasOpen = prevOpenRef.current;

    if (open && !wasOpen) {
      previouslyFocusedElementRef.current =
        document.activeElement as HTMLElement | null;
    } else if (!open && wasOpen) {
      setTimeout(() => {
        const container = portal ?? document.body;
        const closeAutoFocusEvent = new CustomEvent(
          CLOSE_AUTO_FOCUS,
          EVENT_OPTIONS
        );

        if (propsRef.current.onCloseAutoFocus) {
          container.addEventListener(
            CLOSE_AUTO_FOCUS,
            propsRef.current.onCloseAutoFocus as EventListener,
            { once: true }
          );
        }
        container.dispatchEvent(closeAutoFocusEvent);

        if (!closeAutoFocusEvent.defaultPrevented) {
          const elementToFocus = previouslyFocusedElementRef.current;
          if (elementToFocus && document.body.contains(elementToFocus)) {
            elementToFocus.focus({ preventScroll: true });
          }
        }

        previouslyFocusedElementRef.current = null;
      }, 0);
    }

    prevOpenRef.current = open;
  }, [open, portal, propsRef]);

  useIsomorphicLayoutEffect(() => {
    if (openProp !== undefined) {
      store.setState("open", openProp);
    }
  }, [openProp, store]);

  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined) {
      store.setState("value", valueProp);
    }
  }, [valueProp, store]);

  const contextValue: TourContextValue = {
    alignOffset,
    dismissible,
    modal,
    onCloseAutoFocus,
    onInteractOutside,
    onOpenAutoFocus,
    onPointerDownOutside,
    sideOffset,
    spotlightPadding,
    stepFooter,
  };

  const portalContextValue: PortalContextValue = {
    onPortalChange: setPortal,
    portal,
  };

  useScrollLock(open && modal);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">({}, rootProps),
    render,
    state: {
      slot: "tour",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <TourContext.Provider value={contextValue}>
        <PortalContext.Provider value={portalContextValue}>
          {element}
        </PortalContext.Provider>
      </TourContext.Provider>
    </StoreContext.Provider>
  );
}

interface TourStepProps extends DivProps {
  align?: Align;
  alignOffset?: number;
  arrowPadding?: number;
  avoidCollisions?: boolean;
  collisionBoundary?: Boundary | Boundary[];
  collisionPadding?: number | Partial<Record<Side, number>>;
  forceMount?: boolean;
  hideWhenDetached?: boolean;
  onStepEnter?: () => void;
  onStepLeave?: () => void;
  required?: boolean;
  side?: Side;
  sideOffset?: number;
  sticky?: "partial" | "always";
  target: string | RefObject<HTMLElement> | HTMLElement;
}

export function TourStep(props: TourStepProps) {
  const {
    target,
    side = "bottom",
    sideOffset,
    align = "center",
    alignOffset,
    collisionBoundary = [],
    collisionPadding = 0,
    arrowPadding = 0,
    sticky = "partial",
    hideWhenDetached = false,
    avoidCollisions = true,
    required = false,
    forceMount = false,
    onStepEnter,
    onStepLeave,
    onPointerDownCapture: onPointerDownCaptureProp,
    onFocusCapture: onFocusCaptureProp,
    onBlurCapture: onBlurCaptureProp,
    children,
    className,
    style,
    render,
    ...stepProps
  } = props;

  const store = useStoreContext(STEP_NAME);

  const [arrow, setArrow] = useState<HTMLSpanElement | null>(null);
  const [footer, setFooter] = useState<FooterElement | null>(null);

  const stepRef = useRef<StepElement | null>(null);
  const stepIdRef = useRef<string>("");
  const stepOrderRef = useRef<number>(-1);
  const isPointerInsideReactTreeRef = useRef(false);
  const isFocusInsideReactTreeRef = useRef(false);

  const open = useStore((state) => state.open);
  const value = useStore((state) => state.value);
  const steps = useStore((state) => state.steps);
  const context = useTourContext(STEP_NAME);

  const resolvedSideOffset = sideOffset ?? context.sideOffset;
  const resolvedAlignOffset = alignOffset ?? context.alignOffset;

  useIsomorphicLayoutEffect(() => {
    const { id, index } = store.addStep({
      align,
      alignOffset: resolvedAlignOffset,
      arrowPadding,
      avoidCollisions,
      collisionBoundary,
      collisionPadding,
      hideWhenDetached,
      onStepEnter,
      onStepLeave,
      required,
      side,
      sideOffset: resolvedSideOffset,
      sticky,
      target,
    });
    stepIdRef.current = id;
    stepOrderRef.current = index;

    return () => {
      store.removeStep(stepIdRef.current);
    };
  }, [
    target,
    side,
    resolvedSideOffset,
    align,
    resolvedAlignOffset,
    collisionPadding,
    arrowPadding,
    sticky,
    hideWhenDetached,
    avoidCollisions,
    required,
    onStepEnter,
    onStepLeave,
    store,
  ]);

  const stepData = steps[value];
  const targetElement = stepData ? getTargetElement(stepData.target) : null;

  const isCurrentStep = stepOrderRef.current === value;

  // kept: floating-ui middleware identity-as-cache-key (avoids re-positioning)
  const middleware = useMemo(() => {
    if (!stepData) return [];

    const mainAxisOffset = stepData.sideOffset ?? resolvedSideOffset;
    const crossAxisOffset = stepData.alignOffset ?? resolvedAlignOffset;

    const padding =
      typeof stepData.collisionPadding === "number"
        ? stepData.collisionPadding
        : {
            bottom: stepData.collisionPadding?.bottom ?? 0,
            left: stepData.collisionPadding?.left ?? 0,
            right: stepData.collisionPadding?.right ?? 0,
            top: stepData.collisionPadding?.top ?? 0,
          };

    const boundary = Array.isArray(stepData.collisionBoundary)
      ? stepData.collisionBoundary
      : stepData.collisionBoundary
        ? [stepData.collisionBoundary]
        : [];
    const hasExplicitBoundaries = boundary.length > 0;

    const detectOverflowOptions = {
      altBoundary: hasExplicitBoundaries,
      boundary: boundary.filter((b): b is Element => b !== null),
      padding,
    };

    return [
      offset({
        alignmentAxis: crossAxisOffset,
        mainAxis: mainAxisOffset,
      }),
      stepData.avoidCollisions &&
        shift({
          crossAxis: false,
          limiter: stepData.sticky === "partial" ? limitShift() : undefined,
          mainAxis: true,
          ...detectOverflowOptions,
        }),
      stepData.avoidCollisions && flip({ ...detectOverflowOptions }),
      arrow && onArrow({ element: arrow, padding: stepData.arrowPadding }),
      stepData.hideWhenDetached &&
        hide({
          strategy: "referenceHidden",
          ...detectOverflowOptions,
        }),
    ].filter(Boolean) as Middleware[];
  }, [stepData, resolvedSideOffset, resolvedAlignOffset, arrow]);

  const placement = getPlacement(
    stepData?.side ?? side,
    stepData?.align ?? align
  );

  const {
    refs,
    floatingStyles,
    placement: finalPlacement,
    middlewareData,
  } = useFloating({
    elements: {
      reference: targetElement,
    },
    middleware,
    placement,
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
  });

  const composedRef = useComposedRefs(refs.setFloating, stepRef);

  const [placedSide, placedAlign] =
    getSideAndAlignFromPlacement(finalPlacement);

  const arrowX = middlewareData.arrow?.x;
  const arrowY = middlewareData.arrow?.y;
  const cannotCenterArrow = middlewareData.arrow?.centerOffset !== 0;
  const isHidden = hideWhenDetached && middlewareData.hide?.referenceHidden;

  const stepContextValue: StepContextValue = {
    arrowX,
    arrowY,
    onArrowChange: setArrow,
    onFooterChange: setFooter,
    placedAlign,
    placedSide,
    shouldHideArrow: cannotCenterArrow,
  };

  useEffect(() => {
    if (open && targetElement && isCurrentStep) {
      updateMask(store, targetElement, context.spotlightPadding);

      let rafId: number | null = null;

      function onResize() {
        if (targetElement) {
          updateMask(store, targetElement, context.spotlightPadding);
        }
      }

      function onScroll() {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(() => {
          if (targetElement) {
            updateMask(store, targetElement, context.spotlightPadding);
          }
          rafId = null;
        });
      }

      window.addEventListener("resize", onResize);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("scroll", onScroll);
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
      };
    }
  }, [open, targetElement, isCurrentStep, store, context.spotlightPadding]);

  useEffect(() => {
    if (!(open && isCurrentStep)) return;

    const stepElement = stepRef.current;
    if (!stepElement) return;

    const ownerDocument = stepElement.ownerDocument;

    function onPointerDown(event: PointerEvent) {
      if (event.target && !isPointerInsideReactTreeRef.current) {
        const pointerDownOutsideEvent = new CustomEvent(POINTER_DOWN_OUTSIDE, {
          ...EVENT_OPTIONS,
          detail: { originalEvent: event },
        });

        context.onPointerDownOutside?.(pointerDownOutsideEvent);

        const interactOutsideEvent = new CustomEvent(INTERACT_OUTSIDE, {
          ...EVENT_OPTIONS,
          detail: { originalEvent: event },
        });
        context.onInteractOutside?.(interactOutsideEvent);

        if (
          !(
            pointerDownOutsideEvent.defaultPrevented ||
            interactOutsideEvent.defaultPrevented
          ) &&
          context.dismissible
        ) {
          store.setState("open", false);
        }
      }

      isPointerInsideReactTreeRef.current = false;
    }

    const timerId = window.setTimeout(() => {
      ownerDocument.addEventListener("pointerdown", onPointerDown);
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      ownerDocument.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, isCurrentStep, store, context]);

  useEffect(() => {
    if (!(open && isCurrentStep)) return;

    const stepElement = stepRef.current;
    if (!stepElement) return;

    const ownerDocument = stepElement.ownerDocument;

    function onFocusIn(event: FocusEvent) {
      const target = event.target as HTMLElement;

      const isFocusInStep = stepElement?.contains(target);
      const isFocusInTarget = targetElement?.contains(target);

      if (
        event.target &&
        !isFocusInsideReactTreeRef.current &&
        !isFocusInStep &&
        !isFocusInTarget
      ) {
        const interactOutsideEvent = new CustomEvent(INTERACT_OUTSIDE, {
          ...EVENT_OPTIONS,
          detail: { originalEvent: event },
        });

        context.onInteractOutside?.(interactOutsideEvent);

        if (!interactOutsideEvent.defaultPrevented && context.dismissible) {
          store.setState("open", false);
        }
      }
    }

    ownerDocument.addEventListener("focusin", onFocusIn);

    return () => {
      ownerDocument.removeEventListener("focusin", onFocusIn);
    };
  }, [open, isCurrentStep, store, context, targetElement]);

  function onPointerDownCapture(event: ReactPointerEvent<StepElement>) {
    onPointerDownCaptureProp?.(event);
    isPointerInsideReactTreeRef.current = true;
  }

  function onFocusCapture(event: ReactFocusEvent<StepElement>) {
    onFocusCaptureProp?.(event);
    isFocusInsideReactTreeRef.current = true;
  }

  function onBlurCapture(event: ReactFocusEvent<StepElement>) {
    onBlurCaptureProp?.(event);
    isFocusInsideReactTreeRef.current = false;
  }

  useEffect(() => {
    if (!(open && isCurrentStep && targetElement)) return;

    function onTargetPointerDownCapture() {
      isPointerInsideReactTreeRef.current = true;
    }

    function onTargetFocusCapture() {
      isFocusInsideReactTreeRef.current = true;
    }

    function onTargetBlurCapture() {
      isFocusInsideReactTreeRef.current = false;
    }

    targetElement.addEventListener(
      "pointerdown",
      onTargetPointerDownCapture,
      true
    );
    targetElement.addEventListener("focus", onTargetFocusCapture, true);
    targetElement.addEventListener("blur", onTargetBlurCapture, true);

    return () => {
      targetElement.removeEventListener(
        "pointerdown",
        onTargetPointerDownCapture,
        true
      );
      targetElement.removeEventListener("focus", onTargetFocusCapture, true);
      targetElement.removeEventListener("blur", onTargetBlurCapture, true);
    };
  }, [open, isCurrentStep, targetElement]);

  useFocusGuards();
  useFocusTrap(
    stepRef,
    open && isCurrentStep,
    open,
    context.onOpenAutoFocus,
    context.onCloseAutoFocus
  );

  const stepChildren = (
    <>
      {children}
      {!footer && (
        <DefaultFooterContext.Provider value={true}>
          {context.stepFooter}
        </DefaultFooterContext.Provider>
      )}
    </>
  );

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: stepChildren,
        className: cn(
          "fixed z-50 flex w-80 flex-col gap-4 rounded-lg border bg-popover p-4 text-popover-foreground shadow-md outline-none",
          className
        ),
        onBlurCapture,
        onFocusCapture,
        onPointerDownCapture,
        ref: composedRef,
        style: {
          ...style,
          ...floatingStyles,
          pointerEvents: isHidden ? "none" : undefined,
          visibility: isHidden ? "hidden" : undefined,
        },
        tabIndex: -1,
      },
      stepProps
    ),
    render,
    state: {
      align: placedAlign,
      side: placedSide,
      slot: "tour-step",
    },
  });

  if (!(open && stepData && (targetElement || forceMount) && isCurrentStep)) {
    return null;
  }

  return (
    <StepContext.Provider value={stepContextValue}>
      {element}
    </StepContext.Provider>
  );
}

interface TourSpotlightProps extends DivProps {
  forceMount?: boolean;
}

export function TourSpotlight(props: TourSpotlightProps) {
  const {
    render,
    className,
    style,
    forceMount = false,
    ...backdropProps
  } = props;

  const open = useStore((state) => state.open);
  const maskPath = useStore((state) => state.maskPath);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "fixed inset-0 z-50 bg-black/90 transition-opacity duration-200 data-[state=closed]:opacity-0 data-[state=open]:opacity-100",
          className
        ),
        style: {
          clipPath: maskPath,
          ...style,
        },
      },
      backdropProps
    ),
    render,
    state: {
      slot: "tour-spotlight",
      state: getDataState(open),
    },
  });

  if (!(open || forceMount)) return null;

  return element;
}

interface TourSpotlightRingProps extends DivProps {
  forceMount?: boolean;
}

export function TourSpotlightRing(props: TourSpotlightRingProps) {
  const { render, className, style, forceMount = false, ...ringProps } = props;

  const open = useStore((state) => state.open);
  const spotlightRect = useStore((state) => state.spotlightRect);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "pointer-events-none fixed z-50 border-ring ring-[3px] ring-ring/50",
          className
        ),
        style: spotlightRect
          ? {
              height: spotlightRect.height,
              left: spotlightRect.x,
              top: spotlightRect.y,
              width: spotlightRect.width,
              ...style,
            }
          : style,
      },
      ringProps
    ),
    render,
    state: {
      slot: "tour-spotlight-ring",
      state: getDataState(open),
    },
  });

  if (!(open || forceMount)) return null;
  if (!spotlightRect) return null;

  return element;
}

interface TourPortalProps {
  children?: ReactNode;
  container?: HTMLElement | null;
}

export function TourPortal(props: TourPortalProps) {
  const { children, container } = props;

  const portalContext = usePortalContext(PORTAL_NAME);

  const [mounted, setMounted] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setMounted(true);

    const node = container ?? document.body;

    portalContext?.onPortalChange(node);
    return () => {
      portalContext?.onPortalChange(null);
    };
  }, [container, portalContext]);

  if (!mounted) return null;

  const portalContainer = container ?? portalContext?.portal ?? document.body;

  return ReactDOM.createPortal(children, portalContainer);
}

interface TourArrowProps extends ComponentProps<"svg"> {
  height?: number;
  width?: number;
}

export function TourArrow(props: TourArrowProps) {
  const { width = 10, height = 5, className, children, ...arrowProps } = props;

  const stepContext = useStepContext(ARROW_NAME);
  const baseSide = OPPOSITE_SIDE[stepContext.placedSide];

  return (
    <span
      data-slot="tour-arrow"
      ref={stepContext.onArrowChange}
      style={{
        left:
          stepContext.arrowX == null ? undefined : `${stepContext.arrowX}px`,
        position: "absolute",
        top: stepContext.arrowY == null ? undefined : `${stepContext.arrowY}px`,
        [baseSide]: 0,
        transform: {
          bottom: "rotate(180deg)",
          left: "translateY(50%) rotate(-90deg) translateX(50%)",
          right: "translateY(50%) rotate(90deg) translateX(-50%)",
          top: "translateY(100%)",
        }[stepContext.placedSide],
        transformOrigin: {
          bottom: "center 0",
          left: "100% 0",
          right: "0 0",
          top: "",
        }[stepContext.placedSide],
        visibility: stepContext.shouldHideArrow ? "hidden" : undefined,
      }}
    >
      <svg
        height={height}
        preserveAspectRatio="none"
        viewBox="0 0 30 10"
        width={width}
        {...arrowProps}
        className={cn("block fill-popover stroke-border", className)}
      >
        {children ?? <polygon points="0,0 30,0 15,10" />}
      </svg>
    </span>
  );
}

export function TourHeader(props: DivProps) {
  const { render, className, ...headerProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex flex-col gap-1.5 text-center sm:text-left",
          className
        ),
      },
      headerProps
    ),
    render,
    state: {
      slot: "tour-header",
    },
  });
}

export function TourTitle(props: DivProps) {
  const { render, className, ...titleProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "font-semibold text-lg leading-none tracking-tight",
          className
        ),
      },
      titleProps
    ),
    render,
    state: {
      slot: "tour-title",
    },
  });
}

export function TourDescription(props: DivProps) {
  const { render, className, ...descriptionProps } = props;

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("text-muted-foreground text-sm", className),
      },
      descriptionProps
    ),
    render,
    state: {
      slot: "tour-description",
    },
  });
}

interface TourCloseProps
  extends Omit<ComponentProps<"button">, "children">,
    useRender.ComponentProps<"button"> {}

export function TourClose(props: TourCloseProps) {
  const {
    render,
    className,
    onClick: onClickProp,
    ...closeButtonProps
  } = props;

  const store = useStoreContext(CLOSE_NAME);

  function onClick(event: ReactMouseEvent<CloseElement>) {
    onClickProp?.(event);
    if (event.defaultPrevented) return;

    store.setState("open", false);
  }

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-label": "Close tour",
        children: <XIcon className="size-4" />,
        className: cn(
          // Layout & Size
          "absolute top-4 right-4",
          // Shape & Border
          "rounded-xxs opacity-70 ring-offset-background",
          // Transitions
          "transition-opacity",
          // Hover state
          "hover:opacity-100",
          // Focus state
          "focus-visible:focus-ring",
          // Disabled state
          "disabled:disabled-state",
          // Child selectors
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className
        ),
        onClick,
        type: "button",
      },
      closeButtonProps
    ),
    render,
    state: {},
  });
}

interface TourPrevProps extends Omit<ComponentProps<typeof Button>, "onClick"> {
  onClick?: (event: ReactMouseEvent<PrevElement>) => void;
}

export function TourPrev(props: TourPrevProps) {
  const { children, onClick: onClickProp, ...prevButtonProps } = props;

  const store = useStoreContext(PREV_NAME);
  const value = useStore((state) => state.value);

  function onClick(event: ReactMouseEvent<PrevElement>) {
    onClickProp?.(event);
    if (event.defaultPrevented) return;

    if (value > 0) {
      store.setState("value", value - 1);
    }
  }

  return (
    <Button
      aria-label="Previous step"
      data-slot="tour-prev"
      type="button"
      variant="outline"
      {...prevButtonProps}
      disabled={value === 0}
      onClick={onClick}
    >
      {children ?? (
        <>
          <ChevronLeftIcon />
          Previous
        </>
      )}
    </Button>
  );
}

interface TourNextProps extends Omit<ComponentProps<typeof Button>, "onClick"> {
  onClick?: (event: ReactMouseEvent<NextElement>) => void;
}

export function TourNext(props: TourNextProps) {
  const { children, onClick: onClickProp, ...nextButtonProps } = props;
  const store = useStoreContext(NEXT_NAME);
  const value = useStore((state) => state.value);
  const steps = useStore((state) => state.steps);

  const isLastStep = value === steps.length - 1;

  function onClick(event: ReactMouseEvent<NextElement>) {
    onClickProp?.(event);
    if (event.defaultPrevented) return;

    store.setState("value", value + 1);
  }

  return (
    <Button
      aria-label="Next step"
      data-slot="tour-next"
      type="button"
      {...nextButtonProps}
      onClick={onClick}
    >
      {children ?? (
        <>
          {isLastStep ? "Finish" : "Next"}
          {!isLastStep && <ChevronRightIcon />}
        </>
      )}
    </Button>
  );
}

interface TourSkipProps extends Omit<ComponentProps<typeof Button>, "onClick"> {
  onClick?: (event: ReactMouseEvent<SkipElement>) => void;
}

export function TourSkip(props: TourSkipProps) {
  const { children, onClick: onClickProp, ...skipButtonProps } = props;

  const store = useStoreContext(SKIP_NAME);

  function onClick(event: ReactMouseEvent<SkipElement>) {
    onClickProp?.(event);
    if (event.defaultPrevented) return;

    store.setState("open", false);
  }

  return (
    <Button
      aria-label="Skip tour"
      data-slot="tour-skip"
      type="button"
      variant="outline"
      {...skipButtonProps}
      onClick={onClick}
    >
      {children ?? "Skip"}
    </Button>
  );
}

interface TourStepCounterProps extends DivProps {
  format?: (current: number, total: number) => string;
}

export function TourStepCounter(props: TourStepCounterProps) {
  const {
    format = (current, total) => `${current} / ${total}`,
    render,
    className,
    children,
    ...stepCounterProps
  } = props;

  const value = useStore((state) => state.value);
  const steps = useStore((state) => state.steps);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: children ?? format(value + 1, steps.length),
        className: cn("text-muted-foreground text-sm", className),
      },
      stepCounterProps
    ),
    render,
    state: {
      slot: "tour-step-counter",
    },
  });
}

export function TourFooter(props: DivProps) {
  const { render, className, ref, ...footerProps } = props;

  const stepContext = useStepContext(FOOTER_NAME);
  const hasDefaultFooter = useContext(DefaultFooterContext);

  const composedRef = useComposedRefs(
    ref,
    hasDefaultFooter ? undefined : stepContext.onFooterChange
  );

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
          className
        ),
        ref: composedRef,
      },
      footerProps
    ),
    render,
    state: {
      slot: "tour-footer",
    },
  });
}
