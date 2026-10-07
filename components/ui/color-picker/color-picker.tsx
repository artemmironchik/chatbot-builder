"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { useRender } from "@base-ui/react/use-render";
import { PipetteIcon } from "lucide-react";
import {
  type ComponentProps,
  type HTMLAttributes,
  isValidElement,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Button } from "~/ui/button";
import {
  type ColorFormat,
  type ColorValue,
  colorFormats,
  colorToString,
  type HSVColorValue,
  hexToRgb,
  hsvToRgb,
  rgbToHex,
  rgbToHsv,
} from "~/ui/color-picker/utils";
import type { Input } from "~/ui/input";
import type { FieldSize } from "~/ui/lib/ui-types";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

export type { ColorFormat };

import { useComposedRefs } from "~/ui/lib/compose-refs";

import logger from "~/utils/logger";
import { tryCatch } from "~/utils/try-catch";

import { HexInput, HsbInput, HslInput, RgbInput } from "./input";
import {
  ColorPickerContext,
  type ColorPickerContextValue,
  type PopoverChangeEventDetails,
  type Store,
  StoreContext,
  type StoreState,
  useColorPicker,
  useColorPickerContext,
  useStoreContext,
} from "./store";

export { useColorPicker } from "./store";

const ROOT_IMPL_NAME = "ColorPickerImpl";
const TRIGGER_NAME = "ColorPickerTrigger";
const CONTENT_NAME = "ColorPickerContent";
const AREA_NAME = "ColorPickerArea";
const HUE_SLIDER_NAME = "ColorPickerHueSlider";
const ALPHA_SLIDER_NAME = "ColorPickerAlphaSlider";
const SWATCH_NAME = "ColorPickerSwatch";
const EYE_DROPPER_NAME = "ColorPickerEyeDropper";
const FORMAT_SELECT_NAME = "ColorPickerFormatSelect";
const INPUT_NAME = "ColorPickerInput";

interface DivProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

type RootElement = HTMLDivElement;
type AreaElement = HTMLDivElement;

export interface ColorPickerProps
  extends Omit<DivProps, "onValueChange">,
    Pick<ComponentProps<typeof Popover>, "defaultOpen" | "open" | "modal"> {
  defaultFormat?: ColorFormat;
  defaultValue?: string;
  disabled?: boolean;
  format?: ColorFormat;
  inline?: boolean;
  name?: string;
  onFormatChange?: (format: ColorFormat) => void;
  onOpenChange?: (
    open: boolean,
    eventDetails?: PopoverChangeEventDetails
  ) => void;
  onValueChange?: (value: string) => void;
  readOnly?: boolean;
  required?: boolean;
  value?: string;
}

export function ColorPicker(props: ColorPickerProps) {
  const {
    value: valueProp,
    defaultValue = "#000000",
    onValueChange,
    format: formatProp,
    defaultFormat = "hex",
    onFormatChange,
    defaultOpen,
    open: openProp,
    onOpenChange,
    name,
    disabled,
    inline,
    readOnly,
    required,
    ...rootProps
  } = props;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => {
    const colorString = valueProp ?? defaultValue;
    const color = hexToRgb(colorString) ?? { a: 1, b: 0, g: 0, r: 0 };

    return {
      color,
      format: formatProp ?? defaultFormat,
      hsv: rgbToHsv(color),
      open: openProp ?? defaultOpen ?? false,
    };
  });

  const propsRef = useAsRef({
    onFormatChange,
    onOpenChange,
    onValueChange,
  });

  // kept: store identity must stay stable; closure binds notify/setState callbacks
  const store = useMemo<Store>(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setColor: (value: ColorValue) => {
        if (Object.is(stateRef.current.color, value)) return;

        const prevState = { ...stateRef.current };
        stateRef.current.color = value;

        if (propsRef.current.onValueChange) {
          const colorString = colorToString(value, prevState.format);
          propsRef.current.onValueChange(colorString);
        }

        store.notify();
      },
      setFormat: (value: ColorFormat) => {
        if (Object.is(stateRef.current.format, value)) return;

        stateRef.current.format = value;

        if (propsRef.current.onFormatChange) {
          propsRef.current.onFormatChange(value);
        }

        store.notify();
      },
      setHsv: (value: HSVColorValue) => {
        if (Object.is(stateRef.current.hsv, value)) return;

        const prevState = { ...stateRef.current };
        stateRef.current.hsv = value;

        if (propsRef.current.onValueChange) {
          const colorValue = hsvToRgb(value);
          const colorString = colorToString(colorValue, prevState.format);
          propsRef.current.onValueChange(colorString);
        }

        store.notify();
      },
      setOpen: (value: boolean, eventDetails?: PopoverChangeEventDetails) => {
        if (Object.is(stateRef.current.open, value)) return;

        stateRef.current.open = value;

        if (propsRef.current.onOpenChange) {
          propsRef.current.onOpenChange(value, eventDetails);
        }

        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef, propsRef]
  );

  return (
    <StoreContext.Provider value={store}>
      <ColorPickerImpl
        {...rootProps}
        defaultOpen={defaultOpen}
        disabled={disabled}
        inline={inline}
        name={name}
        open={openProp}
        readOnly={readOnly}
        required={required}
        value={valueProp}
      />
    </StoreContext.Provider>
  );
}

interface ColorPickerImplProps
  extends Omit<
    ColorPickerProps,
    | "defaultValue"
    | "onValueChange"
    | "onOpenChange"
    | "format"
    | "defaultFormat"
    | "onFormatChange"
  > {}

function ColorPickerImpl(props: ColorPickerImplProps) {
  const {
    value: valueProp,
    defaultOpen,
    open: openProp,
    name,
    ref,
    render,
    disabled,
    inline,
    modal,
    readOnly,
    required,
    ...rootProps
  } = props;

  const store = useStoreContext(ROOT_IMPL_NAME);

  const [formTrigger, setFormTrigger] = useState<RootElement | null>(null);
  const composedRef = useComposedRefs(ref, (node) => setFormTrigger(node));
  const isFormControl = formTrigger ? !!formTrigger.closest("form") : true;

  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined) {
      const currentState = store.getState();
      const color = hexToRgb(valueProp, currentState.color.a);
      if (!color) return;
      const hsv = rgbToHsv(color);
      store.setColor(color);
      store.setHsv(hsv);
    }
  }, [valueProp]);

  useIsomorphicLayoutEffect(() => {
    if (openProp !== undefined) {
      store.setOpen(openProp);
    }
  }, [openProp, store]);

  const contextValue: ColorPickerContextValue = {
    disabled,
    inline,
    readOnly,
    required,
  };

  const value = useColorPicker((state) => rgbToHex(state.color));
  const open = useColorPicker((state) => state.open);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">({ ref: composedRef }, rootProps),
    render,
    state: {
      slot: "color-picker",
    },
  });

  if (inline) {
    return (
      <ColorPickerContext.Provider value={contextValue}>
        {element}
        {isFormControl && (
          <VisuallyHiddenInput
            control={formTrigger}
            disabled={disabled}
            name={name}
            readOnly={readOnly}
            required={required}
            type="hidden"
            value={value}
          />
        )}
      </ColorPickerContext.Provider>
    );
  }

  return (
    <ColorPickerContext.Provider value={contextValue}>
      <Popover
        defaultOpen={defaultOpen}
        modal={modal}
        onOpenChange={store.setOpen}
        open={open}
      >
        {element}
        {isFormControl && (
          <VisuallyHiddenInput
            control={formTrigger}
            disabled={disabled}
            name={name}
            readOnly={readOnly}
            required={required}
            type="hidden"
            value={value}
          />
        )}
      </Popover>
    </ColorPickerContext.Provider>
  );
}

export function ColorPickerTrigger(
  props: ComponentProps<typeof PopoverTrigger>
) {
  const { disabled, render, ...triggerProps } = props;

  const context = useColorPickerContext(TRIGGER_NAME);

  const isDisabled = disabled || context.disabled;

  const renderType = isValidElement(render) ? render.type : null;
  const isNativeButton =
    !render || renderType === "button" || renderType === Button;

  return (
    <PopoverTrigger
      data-slot="color-picker-trigger"
      disabled={isDisabled}
      nativeButton={isNativeButton}
      render={render ?? <Button />}
      {...triggerProps}
    />
  );
}

export function ColorPickerContent(
  props: ComponentProps<typeof PopoverContent>
) {
  const { className, children, ...popoverContentProps } = props;
  const {
    initialFocus: _if,
    finalFocus: _ff,
    portalProps: _pp,
    side: _s,
    align: _a,
    sideOffset: _so,
    alignOffset: _ao,
    tooltipStyle: _ts,
    anchor: _anc,
    render: _render,
    ...divProps
  } = popoverContentProps;

  const context = useColorPickerContext(CONTENT_NAME);

  if (context.inline) {
    return (
      <div
        data-slot="color-picker-content"
        {...(divProps as HTMLAttributes<HTMLDivElement>)}
        className={cn("flex w-85 flex-col gap-4 p-4", className)}
      >
        {children}
      </div>
    );
  }

  return (
    <PopoverContent
      data-slot="color-picker-content"
      {...popoverContentProps}
      className={cn("w-85", className)}
      contentClassName="space-y-4"
    >
      {children}
    </PopoverContent>
  );
}

export function ColorPickerArea(props: DivProps) {
  const {
    onPointerDown: onPointerDownProp,
    onPointerMove: onPointerMoveProp,
    onPointerUp: onPointerUpProp,
    className,
    ref,
    render,
    ...areaProps
  } = props;

  const propsRef = useAsRef({
    onPointerDown: onPointerDownProp,
    onPointerMove: onPointerMoveProp,
    onPointerUp: onPointerUpProp,
  });

  const context = useColorPickerContext(AREA_NAME);
  const store = useStoreContext(AREA_NAME);

  const hsv = useColorPicker((state) => state.hsv);

  const isDraggingRef = useRef(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const composedRef = useComposedRefs(ref, areaRef);

  const updateColorFromPosition = (clientX: number, clientY: number) => {
    if (!areaRef.current) return;

    const rect = areaRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));

    const newHsv: HSVColorValue = {
      a: hsv?.a ?? 1,
      h: hsv?.h ?? 0,
      s: Math.round(x * 100),
      v: Math.round(y * 100),
    };

    store.setHsv(newHsv);
    store.setColor(hsvToRgb(newHsv));
  };

  const onPointerDown = (event: ReactPointerEvent<AreaElement>) => {
    if (context.disabled) return;
    propsRef.current.onPointerDown?.(event);
    if (event.defaultPrevented) return;

    isDraggingRef.current = true;
    areaRef.current?.setPointerCapture(event.pointerId);
    updateColorFromPosition(event.clientX, event.clientY);
  };

  const onPointerMove = (event: ReactPointerEvent<AreaElement>) => {
    propsRef.current.onPointerMove?.(event);
    if (event.defaultPrevented) return;

    if (isDraggingRef.current) {
      updateColorFromPosition(event.clientX, event.clientY);
    }
  };

  const onPointerUp = (event: ReactPointerEvent<AreaElement>) => {
    propsRef.current.onPointerUp?.(event);
    if (event.defaultPrevented) return;

    isDraggingRef.current = false;
    areaRef.current?.releasePointerCapture(event.pointerId);
  };

  const hue = hsv?.h ?? 0;
  const backgroundHue = hsvToRgb({ a: 1, h: hue, s: 100, v: 100 });

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: (
          <>
            <div className="absolute inset-0 overflow-hidden rounded-sm">
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: `rgb(${backgroundHue.r}, ${backgroundHue.g}, ${backgroundHue.b})`,
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(to right, #fff, transparent)",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(to bottom, transparent, #000)",
                }}
              />
            </div>
            <div
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
              style={{
                left: `${hsv?.s ?? 0}%`,
                top: `${100 - (hsv?.v ?? 0)}%`,
              }}
            />
          </>
        ),
        className: cn(
          "relative h-40 w-full cursor-crosshair touch-none rounded-sm border",
          context.disabled && "disabled-state",
          className
        ),
        onPointerDown,
        onPointerMove,
        onPointerUp,
        ref: composedRef,
      },
      areaProps
    ),
    render,
    state: {
      slot: "color-picker-area",
    },
  });
}

export function ColorPickerHueSlider(
  props: ComponentProps<typeof SliderPrimitive.Root>
) {
  const { className, ...sliderProps } = props;

  const context = useColorPickerContext(HUE_SLIDER_NAME);
  const store = useStoreContext(HUE_SLIDER_NAME);

  const hsv = useColorPicker((state) => state.hsv);

  const onValueChange = (value: number | readonly number[]) => {
    const values = Array.isArray(value) ? value : [value];
    const newHsv: HSVColorValue = {
      a: hsv?.a ?? 1,
      h: values[0] ?? 0,
      s: hsv?.s ?? 0,
      v: hsv?.v ?? 0,
    };
    store.setHsv(newHsv);
    store.setColor(hsvToRgb(newHsv));
  };

  return (
    <SliderPrimitive.Root
      data-slot="color-picker-hue-slider"
      {...sliderProps}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className
      )}
      disabled={context.disabled}
      max={360}
      onValueChange={onValueChange}
      step={1}
      value={[hsv?.h ?? 0]}
    >
      <SliderPrimitive.Control className="relative flex w-full items-center">
        <SliderPrimitive.Track className="relative h-3 w-full grow overflow-hidden rounded-full bg-[linear-gradient(to_right,#ff0000_0%,#ffff00_16.66%,#00ff00_33.33%,#00ffff_50%,#0000ff_66.66%,#ff00ff_83.33%,#ff0000_100%)]" />
        <SliderPrimitive.Thumb
          aria-label="Hue"
          className="focus-visible:focus-ring disabled:disabled-state block size-4 rounded-full border border-primary/50 bg-background shadow transition-colors"
        />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export function ColorPickerAlphaSlider(
  props: ComponentProps<typeof SliderPrimitive.Root>
) {
  const { className, ...sliderProps } = props;

  const context = useColorPickerContext(ALPHA_SLIDER_NAME);
  const store = useStoreContext(ALPHA_SLIDER_NAME);

  const color = useColorPicker((state) => state.color);
  const hsv = useColorPicker((state) => state.hsv);

  const onValueChange = (value: number | readonly number[]) => {
    const values = Array.isArray(value) ? value : [value];
    const alpha = (values[0] ?? 0) / 100;
    const newColor = { ...color, a: alpha };
    const newHsv = { ...hsv, a: alpha };
    store.setColor(newColor);
    store.setHsv(newHsv);
  };

  const gradientColor = `rgb(${color?.r ?? 0}, ${color?.g ?? 0}, ${color?.b ?? 0})`;

  return (
    <SliderPrimitive.Root
      data-slot="color-picker-alpha-slider"
      {...sliderProps}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className
      )}
      disabled={context.disabled}
      max={100}
      onValueChange={onValueChange}
      step={1}
      value={[Math.round((color?.a ?? 1) * 100)]}
    >
      <SliderPrimitive.Control className="relative flex w-full items-center">
        <SliderPrimitive.Track
          className="relative h-3 w-full grow overflow-hidden rounded-full"
          style={{
            background:
              "linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)",
            backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0px",
            backgroundSize: "8px 8px",
          }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `linear-gradient(to right, transparent, ${gradientColor})`,
            }}
          />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-label="Alpha"
          className="focus-visible:focus-ring disabled:disabled-state block size-4 rounded-full border border-primary/50 bg-background shadow transition-colors"
        />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export function ColorPickerSwatch(props: DivProps) {
  const { className, render, ...swatchProps } = props;

  const context = useColorPickerContext(SWATCH_NAME);

  const color = useColorPicker((state) => state.color);
  const format = useColorPicker((state) => state.format);

  const backgroundStyle = (() => {
    if (!color) {
      return {
        background:
          "linear-gradient(to bottom right, transparent calc(50% - 1px), hsl(var(--destructive)) calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)) no-repeat",
      };
    }

    const colorString = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;

    if (color.a < 1) {
      return {
        background: `linear-gradient(${colorString}, ${colorString}), repeating-conic-gradient(#ccc 0% 25%, #fff 0% 50%) 0% 50% / 8px 8px`,
      };
    }

    return {
      backgroundColor: colorString,
    };
  })();

  const ariaLabel = color
    ? `Current color: ${colorToString(color, format)}`
    : "No color selected";

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-label": ariaLabel,
        className: cn(
          "box-border size-8 rounded-sm border shadow-sm",
          // Inherit invalid border from FieldRoot ancestor.
          "in-data-[invalid=true]:error-state",
          context.disabled && "disabled-state",
          className
        ),
        role: "img",
        style: {
          ...backgroundStyle,
          forcedColorAdjust: "none",
        },
      },
      swatchProps
    ),
    render,
    state: {
      slot: "color-picker-swatch",
    },
  });
}

export function ColorPickerEyeDropper(props: ComponentProps<typeof Button>) {
  const { size: sizeProp, children, disabled, ...buttonProps } = props;

  const context = useColorPickerContext(EYE_DROPPER_NAME);
  const store = useStoreContext(EYE_DROPPER_NAME);

  const color = useColorPicker((state) => state.color);

  const isDisabled = disabled || context.disabled;

  const onEyeDropper = async () => {
    if (!window.EyeDropper) return;

    const eyeDropper = new window.EyeDropper();
    const { data: result, error } = await tryCatch(eyeDropper.open());
    if (error) {
      logger.warn("EyeDropper error:", error);
      return;
    }

    if (result?.sRGBHex) {
      const currentAlpha = color?.a ?? 1;
      const newColor = hexToRgb(result.sRGBHex, currentAlpha);
      if (!newColor) return;
      const newHsv = rgbToHsv(newColor);
      store.setColor(newColor);
      store.setHsv(newHsv);
    }
  };

  const [hasEyeDropper, setHasEyeDropper] = useState(false);

  useEffect(() => {
    setHasEyeDropper(!!window.EyeDropper);
  }, []);

  if (!hasEyeDropper) return null;

  const size = sizeProp ?? "default";

  return (
    <Button
      data-slot="color-picker-eye-dropper"
      {...buttonProps}
      disabled={isDisabled}
      onClick={onEyeDropper}
      size={size}
      variant="outline"
    >
      {children ?? <PipetteIcon />}
    </Button>
  );
}

interface ColorPickerFormatSelectProps
  extends Omit<ComponentProps<typeof Select>, "value" | "onValueChange">,
    Pick<ComponentProps<typeof SelectTrigger>, "size" | "className"> {}

const FORMAT_ITEMS = colorFormats.map((f) => ({
  label: f.toUpperCase(),
  value: f,
}));

export function ColorPickerFormatSelect(props: ColorPickerFormatSelectProps) {
  const { size, disabled, className, ...selectProps } = props;

  const context = useColorPickerContext(FORMAT_SELECT_NAME);
  const store = useStoreContext(FORMAT_SELECT_NAME);
  const isDisabled = disabled || context.disabled;

  const format = useColorPicker((state) => state.format);

  const onFormatChange = (value: unknown) => {
    store.setFormat(value as ColorFormat);
  };

  return (
    <Select
      data-slot="color-picker-format-select"
      items={FORMAT_ITEMS}
      {...selectProps}
      disabled={isDisabled}
      onValueChange={onFormatChange}
      value={format}
    >
      <SelectTrigger
        className={cn(className)}
        data-slot="color-picker-format-select-trigger"
        size={size}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {FORMAT_ITEMS.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface ColorPickerInputProps
  extends Omit<ComponentProps<typeof Input>, "value" | "onChange" | "color"> {
  withoutAlpha?: boolean;
}

export function ColorPickerInput(props: ColorPickerInputProps) {
  const { className, style, size, ...restProps } = props;
  const store = useStoreContext(INPUT_NAME);
  const context = useColorPickerContext(INPUT_NAME);

  const color = useColorPicker((state) => state.color);
  const format = useColorPicker((state) => state.format);
  const hsv = useColorPicker((state) => state.hsv);

  const resolvedClassName =
    typeof className === "function" ? undefined : className;
  const resolvedStyle = typeof style === "function" ? undefined : style;
  const resolvedSize: FieldSize | undefined =
    typeof size === "number" ? undefined : size;

  const onColorChange = (newColor: ColorValue) => {
    const newHsv = rgbToHsv(newColor);
    store.setColor(newColor);
    store.setHsv(newHsv);
  };

  if (format === "hex") {
    return (
      <HexInput
        className={resolvedClassName}
        color={color}
        context={context}
        onColorChange={onColorChange}
        size={resolvedSize}
        style={resolvedStyle}
        {...restProps}
      />
    );
  }

  if (format === "rgb") {
    return (
      <RgbInput
        className={resolvedClassName}
        color={color}
        context={context}
        onColorChange={onColorChange}
        size={resolvedSize}
        style={resolvedStyle}
        {...restProps}
      />
    );
  }

  if (format === "hsl") {
    return (
      <HslInput
        className={resolvedClassName}
        color={color}
        context={context}
        onColorChange={onColorChange}
        size={resolvedSize}
        style={resolvedStyle}
        {...restProps}
      />
    );
  }

  if (format === "hsb") {
    return (
      <HsbInput
        className={resolvedClassName}
        context={context}
        hsv={hsv}
        onColorChange={onColorChange}
        size={resolvedSize}
        style={resolvedStyle}
        {...restProps}
      />
    );
  }
}
