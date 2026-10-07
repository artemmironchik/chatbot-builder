// Intentional barrel — exempt from the no-reexport rule in CLAUDE.md.
// ColorPicker is a 13-piece compound component family (root + trigger +
// content + area + 2 sliders + swatch + eye dropper + format select + input
// + hook + types) designed to be consumed as a unit. Direct-import
// boilerplate would dominate every consumer file.
export {
  type ColorFormat,
  ColorPicker,
  ColorPickerAlphaSlider,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerFormatSelect,
  ColorPickerHueSlider,
  ColorPickerInput,
  type ColorPickerProps,
  ColorPickerSwatch,
  ColorPickerTrigger,
  useColorPicker,
} from "./color-picker";
