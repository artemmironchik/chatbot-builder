import type { ReactNode } from "react";
import type {
  Control,
  ControllerFieldState,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
  RegisterOptions,
} from "react-hook-form";

import type { Option } from "~/types";

export type FieldOption<TValue = string> = Option<TValue>;

/**
 * Coerce string-rendered options back to numbers when binding to numeric
 * schema fields (e.g. `z.number()`). When `"string"`, options round-trip
 * as strings.
 */
export type FieldValueType = "string" | "number";

export type FieldClassNames = {
  root?: string;
  label?: string;
  description?: string;
  error?: string;
  control?: string;
};

/**
 * Aria props the field render-prop forwards onto its primitive. No `id` —
 * Base UI auto-registers a `controlId` via `LabelableContext` and wires
 * `<label htmlFor>` ⇄ `<control id>` automatically. Setting an explicit
 * `id` competes with that registration. `aria-labelledby` is forwarded so
 * non-Base-UI composite primitives (TagsInput, FileUpload, SegmentedInput,
 * PhoneInput, time-picker group, custom Editable) still associate with
 * the FieldLabel; Base UI primitives merge the duplicate harmlessly
 * because they read the same labelId from context.
 */
export type FieldAriaProps = {
  "aria-labelledby"?: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
};

export type FieldRenderProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
  ariaProps: FieldAriaProps;
  /**
   * `true` once an error should surface — gated on
   * `fieldState.isTouched || formState.isSubmitted`. Wrappers whose
   * primitive accepts an `invalid` prop must use this instead of
   * `!!fieldState.error` to avoid red-on-mount flashes.
   */
  showError: boolean;
};

export type FieldRootProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  control: Control<TFieldValues>;
  name: TName;
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    "valueAsNumber" | "valueAsDate" | "setValueAs" | "disabled"
  >;
  shouldUnregister?: boolean;
  disabled?: boolean;
  defaultValue?: ControllerRenderProps<TFieldValues, TName>["value"];

  // shell
  label?: ReactNode;
  description?: ReactNode;
  required?: boolean;
  orientation?: "vertical" | "horizontal" | "responsive";
  classNames?: FieldClassNames;
  /**
   * How `<FieldLabel>` associates with the control.
   * - `"for"` (default) — let Base UI auto-wire `htmlFor` via
   *   `LabelableContext`. Works for any primitive that registers via
   *   `useLabelableId({id})` (Field.Control derivatives: Input, Textarea,
   *   Select.Trigger, Switch, Checkbox, Slider, CheckboxGroup,
   *   RadioGroup, Combobox.Input, etc.).
   * - `"labelledby"` — suppress `htmlFor` on the label and rely solely on
   *   `aria-labelledby` (forwarded via `ariaProps`). Use for primitives
   *   whose root never registers a control id, so Base UI's auto-wire
   *   would emit a phantom `for=` reference (Toggle, ToggleGroup, Rating,
   *   FileUpload root, RangeSlider, custom Mask/Editable/Segmented inputs,
   *   Popover-based pickers Date/DateRange/TimePicker/Color).
   */
  labelStrategy?: "for" | "labelledby";

  children: (props: FieldRenderProps<TFieldValues, TName>) => ReactNode;
};

/** Keys every field wrapper omits from the underlying primitive's prop type. */
export type ControlledKeys =
  | "name"
  | "value"
  | "defaultValue"
  | "checked"
  | "defaultChecked"
  | "onChange"
  | "onValueChange"
  | "onCheckedChange"
  | "onPressedChange"
  | "onBlur"
  | "ref"
  | "id"
  | "aria-invalid"
  | "aria-labelledby"
  | "aria-describedby"
  | "aria-required"
  | "disabled"
  | "required";

/**
 * Keys carved out of every flattened wrapper's props and forwarded to
 * `FieldRoot`. The remainder spreads onto the primitive root (with
 * RHF/ARIA winning afterwards).
 */
export const FIELD_ROOT_KEYS = [
  "control",
  "name",
  "rules",
  "shouldUnregister",
  "disabled",
  "defaultValue",
  "label",
  "description",
  "required",
  "orientation",
  "classNames",
] as const;

export type FieldRootKey = (typeof FIELD_ROOT_KEYS)[number];

/**
 * Discriminated union shared by combobox-style fields. Models filtering as
 * uncontrolled-or-controlled with all-or-nothing semantics for the
 * controlled trio:
 *
 * - **Uncontrolled** — omit the trio; the field auto-filters via the
 *   primitive's built-in `Intl.Collator` matcher.
 * - **Controlled** — pass `filteredItems` + `inputValue` +
 *   `onInputValueChange` (typically wired to `useComboboxFilter` for
 *   async/external filtering). Forgetting any of the three is a TS error.
 */
export type ComboboxFilterProps<TItem> =
  | {
      filteredItems?: never;
      inputValue?: never;
      onInputValueChange?: never;
    }
  | {
      filteredItems: TItem[];
      inputValue: string;
      onInputValueChange: (value: string) => void;
    };
