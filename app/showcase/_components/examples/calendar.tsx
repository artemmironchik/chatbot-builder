"use client";

import { Suspense } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Calendar } from "~/ui/calendar";

export function CalendarSection() {
  return (
    <>
      <Variant title="Single">
        <Suspense>
          <Calendar mode="single" />
        </Suspense>
      </Variant>
      <Variant title="Range">
        <Suspense>
          <Calendar mode="range" />
        </Suspense>
      </Variant>
    </>
  );
}
