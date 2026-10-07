"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  TimePicker,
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
} from "~/ui/time-picker";

function TimePickerControlledDemo() {
  const [value, setValue] = useState("14:30");

  return (
    <div className="flex flex-col gap-4">
      <TimePicker className="w-70" onValueChange={setValue} value={value}>
        <TimePickerLabel>Controlled Time Picker</TimePickerLabel>
        <TimePickerInputGroup>
          <TimePickerInput segment="hour" />
          <TimePickerSeparator />
          <TimePickerInput segment="minute" />
          <TimePickerTrigger />
        </TimePickerInputGroup>
        <TimePickerContent>
          <TimePickerHour />
          <TimePickerMinute />
        </TimePickerContent>
      </TimePicker>
      <div className="flex gap-2">
        <Button onClick={() => setValue("09:00")} size="sm" variant="outline">
          9:00 AM
        </Button>
        <Button onClick={() => setValue("14:30")} size="sm" variant="outline">
          2:30 PM
        </Button>
        <Button onClick={() => setValue("")} size="sm" variant="outline">
          Clear
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">
        Value:{" "}
        <span className="font-mono font-semibold">{value || "None"}</span>
      </p>
    </div>
  );
}

export function TimePickerSection() {
  return (
    <>
      <Variant title="Default">
        <TimePicker className="w-70">
          <TimePickerLabel>Select Time</TimePickerLabel>
          <TimePickerInputGroup>
            <TimePickerInput segment="hour" />
            <TimePickerSeparator />
            <TimePickerInput segment="minute" />
            <TimePickerInput segment="period" />
            <TimePickerTrigger />
          </TimePickerInputGroup>
          <TimePickerContent>
            <TimePickerHour />
            <TimePickerMinute />
            <TimePickerPeriod />
          </TimePickerContent>
        </TimePicker>
      </Variant>
      <Variant title="24-Hour">
        <TimePicker className="w-70" defaultValue="14:30" hour12={false}>
          <TimePickerLabel>Select Time (24h)</TimePickerLabel>
          <TimePickerInputGroup>
            <TimePickerInput segment="hour" />
            <TimePickerSeparator />
            <TimePickerInput segment="minute" />
            <TimePickerTrigger />
          </TimePickerInputGroup>
          <TimePickerContent>
            <TimePickerHour format="2-digit" />
            <TimePickerMinute />
          </TimePickerContent>
        </TimePicker>
      </Variant>
      <Variant title="With Seconds">
        <TimePicker className="w-70" defaultValue="14:30:45" showSeconds>
          <TimePickerLabel>Select Time with Seconds</TimePickerLabel>
          <TimePickerInputGroup>
            <TimePickerInput segment="hour" />
            <TimePickerSeparator />
            <TimePickerInput segment="minute" />
            <TimePickerSeparator />
            <TimePickerInput segment="second" />
            <TimePickerTrigger />
          </TimePickerInputGroup>
          <TimePickerContent>
            <TimePickerHour />
            <TimePickerMinute />
            <TimePickerSecond />
          </TimePickerContent>
        </TimePicker>
      </Variant>
      <Variant title="Controlled">
        <TimePickerControlledDemo />
      </Variant>
    </>
  );
}
