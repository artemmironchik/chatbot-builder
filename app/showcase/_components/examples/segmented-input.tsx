"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { SegmentedInput, SegmentedInputItem } from "~/ui/segmented-input";

function NameDemo() {
  const [first, setFirst] = useState("");
  const [middle, setMiddle] = useState("");
  const [last, setLast] = useState("");

  return (
    <SegmentedInput className="w-full max-w-sm">
      <SegmentedInputItem
        aria-label="First name"
        onChange={(e) => setFirst(e.target.value)}
        placeholder="First"
        value={first}
      />
      <SegmentedInputItem
        aria-label="Middle name"
        onChange={(e) => setMiddle(e.target.value)}
        placeholder="Middle"
        value={middle}
      />
      <SegmentedInputItem
        aria-label="Last name"
        onChange={(e) => setLast(e.target.value)}
        placeholder="Last"
        value={last}
      />
    </SegmentedInput>
  );
}

function DatePartsDemo() {
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [year, setYear] = useState("");

  return (
    <SegmentedInput className="w-full max-w-xs">
      <SegmentedInputItem
        aria-label="Month"
        maxLength={2}
        onChange={(e) => setMonth(e.target.value)}
        placeholder="MM"
        value={month}
      />
      <SegmentedInputItem
        aria-label="Day"
        maxLength={2}
        onChange={(e) => setDay(e.target.value)}
        placeholder="DD"
        value={day}
      />
      <SegmentedInputItem
        aria-label="Year"
        maxLength={4}
        onChange={(e) => setYear(e.target.value)}
        placeholder="YYYY"
        value={year}
      />
    </SegmentedInput>
  );
}

export function SegmentedInputSection() {
  return (
    <>
      <Variant title="Name Parts">
        <NameDemo />
      </Variant>
      <Variant title="Date Parts">
        <DatePartsDemo />
      </Variant>
      <Variant title="Disabled">
        <SegmentedInput className="w-full max-w-sm" disabled>
          <SegmentedInputItem aria-label="First" placeholder="First" />
          <SegmentedInputItem aria-label="Middle" placeholder="Middle" />
          <SegmentedInputItem aria-label="Last" placeholder="Last" />
        </SegmentedInput>
      </Variant>
    </>
  );
}
