// Intentional barrel — exempt from the no-reexport rule in CLAUDE.md.
// Time-picker is a 13-piece compound component family designed to be
// consumed as a unit (root + 8 sub-parts + 4 column variants in a single
// file is typical). Direct-import boilerplate would dominate every consumer.

export type { TimePickerProps } from "./time-picker";
export {
  TimePicker,
  TimePickerClear,
  TimePickerContent,
  TimePickerHour,
  TimePickerInput,
  TimePickerInputGroup,
  TimePickerLabel,
  TimePickerMinute,
  TimePickerPeriod,
  TimePickerSecond,
  TimePickerSeparator,
  TimePickerTrigger,
  useTimePicker,
} from "./time-picker";
