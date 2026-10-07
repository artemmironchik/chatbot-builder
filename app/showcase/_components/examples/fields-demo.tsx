"use client";

import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "lucide-react";
import type { DefaultValues } from "react-hook-form";
import { z } from "zod";

import { Variant } from "~/app/showcase/_components/section";

import { AutocompleteField } from "~/components/fields/autocomplete-field";
import { CheckboxField } from "~/components/fields/checkbox-field";
import { CheckboxGroupField } from "~/components/fields/checkbox-group-field";
import { ColorField } from "~/components/fields/color-field";
import { ComboboxField } from "~/components/fields/combobox-field";
import { DateField } from "~/components/fields/date-field";
import { DateRangeField } from "~/components/fields/date-range-field";
import { EditableField } from "~/components/fields/editable-field";
import { FormRoot } from "~/components/fields/field-root";
import { FileField } from "~/components/fields/file-field";
import { MaskField } from "~/components/fields/mask-field";
import { MultiComboboxField } from "~/components/fields/multi-combobox-field";
import { NumberField } from "~/components/fields/number-field";
import { OtpField } from "~/components/fields/otp-field";
import { PasswordField } from "~/components/fields/password-field";
import { PhoneField } from "~/components/fields/phone-field";
import { RadioGroupField } from "~/components/fields/radio-group-field";
import { RangeSliderField } from "~/components/fields/range-slider-field";
import { RatingField } from "~/components/fields/rating-field";
import {
  SegmentedField,
  type SegmentedPart,
} from "~/components/fields/segmented-field";
import { SelectField } from "~/components/fields/select-field";
import { SliderField } from "~/components/fields/slider-field";
import { SwitchField } from "~/components/fields/switch-field";
import { TagsField } from "~/components/fields/tags-field";
import { TextField } from "~/components/fields/text-field";
import { TextareaField } from "~/components/fields/textarea-field";
import { TimePickerField } from "~/components/fields/time-picker-field";
import { ToggleField } from "~/components/fields/toggle-field";
import { ToggleGroupField } from "~/components/fields/toggle-group-field";
import type { FieldOption } from "~/components/fields/types";

import { Button } from "~/ui/button";
import { FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "~/ui/field";

import { useZodForm } from "~/hooks/use-zod-form";

import logger from "~/utils/logger";

const ROLE_OPTIONS: FieldOption[] = [
  { label: "Admin", value: "admin" },
  { label: "Editor", value: "editor" },
  { label: "Viewer", value: "viewer" },
];

const FRUIT_OPTIONS: FieldOption[] = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  { label: "Durian", value: "durian" },
];

const CITY_OPTIONS: FieldOption[] = [
  { label: "Berlin", value: "berlin" },
  { label: "Lisbon", value: "lisbon" },
  { label: "Tokyo", value: "tokyo" },
];

const PLAN_OPTIONS: FieldOption[] = [
  { label: "Free", value: "free" },
  { label: "Pro", value: "pro" },
  { label: "Enterprise", value: "enterprise" },
];

const HOBBY_OPTIONS: FieldOption[] = [
  { label: "Reading", value: "reading" },
  { label: "Running", value: "running" },
  { label: "Coding", value: "coding" },
];

const FORMAT_OPTIONS: FieldOption[] = [
  { label: <BoldIcon />, value: "bold" },
  { label: <ItalicIcon />, value: "italic" },
  { label: <UnderlineIcon />, value: "underline" },
];

const ALIGN_OPTIONS: FieldOption[] = [
  { label: <AlignLeftIcon />, value: "left" },
  { label: <AlignCenterIcon />, value: "center" },
  { label: <AlignRightIcon />, value: "right" },
];

const SIZE_OPTIONS: FieldOption[] = [
  { label: "Small", value: "sm" },
  { label: "Medium", value: "md" },
  { label: "Large", value: "lg" },
];

const IP_PARTS: SegmentedPart[] = [
  {
    ariaLabel: "IP octet 1",
    inputMode: "numeric",
    maxLength: 3,
    placeholder: "192",
  },
  {
    ariaLabel: "IP octet 2",
    inputMode: "numeric",
    maxLength: 3,
    placeholder: "168",
  },
  {
    ariaLabel: "IP octet 3",
    inputMode: "numeric",
    maxLength: 3,
    placeholder: "1",
  },
  {
    ariaLabel: "IP octet 4",
    inputMode: "numeric",
    maxLength: 3,
    placeholder: "1",
  },
];

const isOctet = (v: string) => /^\d{1,3}$/.test(v) && Number(v) <= 255;

// Required-field validation must visibly fail on blank submit. Each `.min`,
// `.refine`, and date/file `instanceof` guard below proves the wrapper wires
// `aria-invalid` + the FieldError node.
const fieldsDemoSchema = z.object({
  age: z.number({ message: "Required" }).min(1, "Must be > 0").max(120),
  align: z.string().min(1, "Required"),
  bio: z.string().min(1, "Required").max(500),
  birthday: z.date({ message: "Required" }),
  bold: z.boolean().refine((v) => v === true, "Required"),
  city: z.string().min(1, "Required"),
  // pickers tier
  color: z.string().min(1, "Required"),
  // selection tier
  country: z.string().min(1, "Required"),
  darkMode: z.boolean().refine((v) => v === true, "Required"),
  formats: z.array(z.string()).min(1, "Pick at least one"),
  fruit: z.string().min(1, "Required"),
  fruits: z.array(z.string()).min(1, "Pick at least one"),
  hobbies: z.array(z.string()).min(1, "Pick at least one"),
  // segmented tier
  ip: z
    .array(z.string())
    .length(4, "Required")
    .refine((parts) => parts.every(isOctet), "Each octet 0-255"),
  meetingTime: z.string().min(1, "Required"),
  // text tier
  name: z.string().min(1, "Required"),
  nickname: z.string().min(1, "Required"),
  otp: z.string().refine((v) => v.length === 6, "Must be 6 digits"),
  password: z.string().min(8, "Min 8 chars"),
  phone: z.string().refine((v) => /^[\d\s+()-]{7,}$/.test(v), "Invalid phone"),
  plan: z.string().min(1, "Required"),
  priceRange: z
    .tuple([z.number(), z.number()])
    .refine(([from, to]) => from > 0 && to > from, "Invalid range"),
  // misc tier
  rating: z.number().min(1, "Required"),
  // files tier
  resume: z.instanceof(File, { message: "Required" }),
  size: z.string().min(1, "Required"),
  // boolean tier
  subscribe: z.boolean().refine((v) => v === true, "Required"),
  tags: z.array(z.string()).min(1, "Add at least one"),
  vacation: z.object(
    {
      from: z.date({ error: "Required" }),
      to: z.date({ error: "Required" }),
    },
    { error: "Required" }
  ),
  // range tier
  volume: z.number().min(1, "Must be > 0").max(100),
  zip: z.string().min(1, "Required"),
});

type FieldsDemoValues = z.input<typeof fieldsDemoSchema>;

// `DefaultValues<T>` recursively allows `undefined` for required fields,
// avoiding `as unknown as` casts for unfilled Date / File slots.
const DEFAULTS: DefaultValues<FieldsDemoValues> = {
  age: 0,
  align: "",
  bio: "",
  birthday: undefined,
  bold: false,
  city: "",
  color: "",
  country: "",
  darkMode: false,
  formats: [],
  fruit: "",
  fruits: [],
  hobbies: [],
  ip: ["", "", "", ""],
  meetingTime: "",
  name: "",
  nickname: "",
  otp: "",
  password: "",
  phone: "",
  plan: "",
  priceRange: [0, 0],
  rating: 0,
  resume: undefined,
  size: "",
  subscribe: false,
  tags: [],
  vacation: undefined,
  volume: 0,
  zip: "",
};

export function FieldsDemoSection() {
  const form = useZodForm(fieldsDemoSchema, {
    defaultValues: DEFAULTS,
  });

  const { control } = form;

  const gridClass = "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3";

  return (
    <Variant title="All fields">
      <FormRoot
        className="flex w-full flex-col gap-6"
        form={form}
        onSubmit={(values) => {
          logger.info("fields-demo submit", values);
        }}
      >
        <FieldSet>
          <FieldLegend>Inputs, Selects & Pickers</FieldLegend>
          <FieldGroup className={gridClass}>
            <TextField
              control={control}
              label="Name"
              name="name"
              placeholder="Jane Doe"
              required
            />
            <PasswordField
              control={control}
              label="Password"
              name="password"
              placeholder="••••••••"
              required
            />
            <NumberField
              control={control}
              label="Age"
              max={120}
              min={0}
              name="age"
              required
              step={1}
            />
            <MaskField
              control={control}
              label="ZIP code"
              mask="zipCode"
              name="zip"
              placeholder="12345"
              required
            />
            <PhoneField control={control} label="Phone" name="phone" required />
            <OtpField
              control={control}
              label="One-time code"
              length={6}
              name="otp"
              required
            />
            <EditableField
              control={control}
              label="Nickname"
              name="nickname"
              placeholder="Click to edit…"
              required
            />
            <SegmentedField
              control={control}
              description="Connected text inputs joined as one visual unit."
              label="IP address"
              name="ip"
              parts={IP_PARTS}
              required
            />
            <TextareaField
              control={control}
              label="Bio"
              name="bio"
              placeholder="Tell us about yourself"
              required
              rows={3}
            />
            <SelectField
              control={control}
              label="Country / role"
              name="country"
              options={ROLE_OPTIONS}
              placeholder="Pick a role"
              required
            />
            <ComboboxField
              control={control}
              label="Favorite fruit"
              name="fruit"
              options={FRUIT_OPTIONS}
              placeholder="Search fruit…"
              required
            />
            <AutocompleteField
              control={control}
              label="City"
              name="city"
              options={CITY_OPTIONS}
              placeholder="Type a city…"
              required
            />
            <MultiComboboxField
              control={control}
              label="Fruits"
              name="fruits"
              options={FRUIT_OPTIONS}
              placeholder="Select fruits…"
              required
            />
            <TagsField
              control={control}
              label="Tags"
              name="tags"
              placeholder="Add tags…"
              required
            />
            <ColorField
              control={control}
              format="hex"
              label="Theme color"
              name="color"
              required
            />
            <DateField
              control={control}
              label="Birthday"
              name="birthday"
              required
            />
            <DateRangeField
              control={control}
              label="Vacation"
              name="vacation"
              required
            />
            <TimePickerField
              control={control}
              label="Meeting time"
              name="meetingTime"
              required
            />
            <RatingField
              control={control}
              label="Rating"
              name="rating"
              required
            />
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>Checkboxes, Radios & Toggles</FieldLegend>
          <FieldGroup className={gridClass}>
            <CheckboxField
              control={control}
              label="Subscribe to newsletter"
              name="subscribe"
              required
            />
            <SwitchField
              control={control}
              label="Dark mode"
              name="darkMode"
              required
            />
            <ToggleField control={control} label="Bold" name="bold" required>
              <BoldIcon />
            </ToggleField>
            <RadioGroupField
              control={control}
              label="Plan"
              name="plan"
              options={PLAN_OPTIONS}
              required
            />
            <CheckboxGroupField
              control={control}
              label="Hobbies"
              name="hobbies"
              options={HOBBY_OPTIONS}
              required
            />
            <ToggleGroupField
              control={control}
              label="Alignment"
              mode="single"
              name="align"
              options={ALIGN_OPTIONS}
              required
              variant="outline"
            />
            <ToggleGroupField
              control={control}
              label="Formatting"
              mode="multiple"
              name="formats"
              options={FORMAT_OPTIONS}
              required
              variant="outline"
            />
            <ToggleGroupField
              control={control}
              label="Size"
              mode="single"
              name="size"
              options={SIZE_OPTIONS}
              required
              variant="outline"
            />
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>Files & Ranges</FieldLegend>
          <FieldGroup className={gridClass}>
            <FileField
              accept="application/pdf,image/*"
              control={control}
              label="Resume"
              name="resume"
              required
              showPreview
            />
            <SliderField
              control={control}
              label="Volume"
              max={100}
              min={0}
              name="volume"
              required
              step={1}
            />
            <RangeSliderField
              control={control}
              label="Price range"
              max={100}
              min={0}
              name="priceRange"
              required
              step={1}
            />
          </FieldGroup>
        </FieldSet>

        <div className="flex gap-3">
          <Button type="submit">Submit</Button>
          <Button onClick={() => form.reset()} type="button" variant="outline">
            Reset
          </Button>
        </div>
      </FormRoot>
    </Variant>
  );
}
