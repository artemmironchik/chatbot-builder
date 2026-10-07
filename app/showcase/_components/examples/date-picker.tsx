"use client";

import { addDays, format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { type ChangeEvent, Suspense, useState } from "react";
import type { DateRange } from "react-day-picker";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import { Calendar } from "~/ui/calendar";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
} from "~/ui/date-picker";
import { Input } from "~/ui/input";
import { PopoverTrigger } from "~/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";

import { ISO_DATE_FORMAT } from "~/constants/dates";

const PRESETS = [
  { label: "Today", value: "0" },
  { label: "Tomorrow", value: "1" },
  { label: "In 3 days", value: "3" },
  { label: "In a week", value: "7" },
];

function DatePickerSingle() {
  const [date, setDate] = useState<Date | undefined>();
  return (
    <DatePicker>
      <DatePickerTrigger
        className="w-70"
        date={date}
        placeholder="Pick a date"
      />
      <DatePickerContent>
        <Calendar mode="single" onSelect={setDate} selected={date} />
      </DatePickerContent>
    </DatePicker>
  );
}

function DatePickerRange() {
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 7),
  });
  return (
    <DatePicker>
      <DatePickerTrigger
        className="w-70"
        date={date}
        placeholder="Pick a date range"
      />
      <DatePickerContent>
        <Calendar
          defaultMonth={date?.from}
          mode="range"
          numberOfMonths={2}
          onSelect={setDate}
          selected={date}
        />
      </DatePickerContent>
    </DatePicker>
  );
}

function DatePickerDropdown() {
  const [date, setDate] = useState<Date | undefined>();
  return (
    <DatePicker>
      <DatePickerTrigger
        className="w-70"
        date={date}
        placeholder="Date of birth"
      />
      <DatePickerContent>
        <Calendar
          captionLayout="dropdown"
          defaultMonth={date}
          endMonth={new Date()}
          mode="single"
          onSelect={setDate}
          selected={date}
          startMonth={new Date(1900, 0)}
        />
      </DatePickerContent>
    </DatePicker>
  );
}

function DatePickerWithPresets() {
  const [date, setDate] = useState<Date | undefined>();
  const [presetValue, setPresetValue] = useState("");

  function handlePresetChange(v: string | null) {
    if (!v) return;
    setPresetValue(v);
    setDate(addDays(new Date(), Number.parseInt(v, 10)));
  }

  function handleCalendarSelect(d: Date | undefined) {
    setDate(d);
    setPresetValue("");
  }

  return (
    <DatePicker>
      <DatePickerTrigger
        className="w-70"
        date={date}
        placeholder="Pick a date"
      />
      <DatePickerContent contentClassName="flex flex-col gap-2">
        <Select
          items={PRESETS}
          onValueChange={handlePresetChange}
          value={presetValue}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select preset" />
          </SelectTrigger>
          <SelectContent indicator="none">
            {PRESETS.map((p) => (
              <SelectItem
                key={p.value}
                onClick={() => {
                  if (presetValue === p.value) {
                    setPresetValue("");
                    setDate(undefined);
                  }
                }}
                value={p.value}
              >
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Calendar
          mode="single"
          onSelect={handleCalendarSelect}
          selected={date}
        />
      </DatePickerContent>
    </DatePicker>
  );
}

function DatePickerWithInput() {
  const [date, setDate] = useState<Date | undefined>();
  const [inputValue, setInputValue] = useState("");

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    setInputValue(e.target.value);
    const parsed = new Date(e.target.value);
    if (!Number.isNaN(parsed.getTime())) {
      setDate(parsed);
    }
  }

  function handleSelect(d: Date | undefined) {
    setDate(d);
    if (d) setInputValue(format(d, ISO_DATE_FORMAT));
  }

  return (
    <DatePicker>
      <div className="flex items-center gap-2">
        <Input
          className="w-50"
          onChange={handleInputChange}
          placeholder="YYYY-MM-DD"
          value={inputValue}
        />
        <PopoverTrigger
          render={<Button aria-label="Pick date" variant="outline" />}
        >
          <CalendarIcon aria-hidden="true" />
        </PopoverTrigger>
      </div>
      <DatePickerContent>
        <Calendar
          defaultMonth={date}
          mode="single"
          onSelect={handleSelect}
          selected={date}
        />
      </DatePickerContent>
    </DatePicker>
  );
}

function DatePickerCloseOnSelect() {
  const [date, setDate] = useState<Date | undefined>();
  const [open, setOpen] = useState(false);
  return (
    <DatePicker onOpenChange={setOpen} open={open}>
      <DatePickerTrigger
        className="w-70"
        date={date}
        placeholder="Pick a date"
      />
      <DatePickerContent>
        <Calendar
          mode="single"
          onSelect={(d) => {
            setDate(d);
            setOpen(false);
          }}
          selected={date}
        />
      </DatePickerContent>
    </DatePicker>
  );
}

export function DatePickerSection() {
  return (
    <>
      <Variant title="Single">
        <DatePickerSingle />
      </Variant>
      <Variant title="Date Range">
        <Suspense>
          <DatePickerRange />
        </Suspense>
      </Variant>
      <Variant title="Dropdown Navigation">
        <Suspense>
          <DatePickerDropdown />
        </Suspense>
      </Variant>
      <Variant title="With Presets">
        <DatePickerWithPresets />
      </Variant>
      <Variant title="With Input">
        <DatePickerWithInput />
      </Variant>
      <Variant title="Close on Select">
        <DatePickerCloseOnSelect />
      </Variant>
    </>
  );
}
