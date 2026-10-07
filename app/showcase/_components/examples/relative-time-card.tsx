"use client";

import { ClockIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import { RelativeTimeCard } from "~/ui/relative-time-card";

const now = new Date();
const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

export function RelativeTimeCardSection() {
  return (
    <>
      <Variant title="Default">
        <RelativeTimeCard date={fiveMinutesAgo} />
      </Variant>
      <Variant title="Variants">
        <div className="flex items-center gap-4">
          <RelativeTimeCard date={oneHourAgo} variant="default" />
          <RelativeTimeCard date={oneHourAgo} variant="muted" />
          <RelativeTimeCard date={oneHourAgo} variant="ghost" />
        </div>
      </Variant>
      <Variant title="Future date">
        <RelativeTimeCard date={tomorrow} />
      </Variant>
      <Variant title="Multiple timezones">
        <RelativeTimeCard
          date={oneDayAgo}
          timezones={["America/New_York", "Europe/London", "Asia/Tokyo"]}
        />
      </Variant>
      <Variant title="Custom trigger">
        <RelativeTimeCard
          date={now}
          render={<Button size="sm" variant="outline" />}
        >
          <ClockIcon />
          View time details
        </RelativeTimeCard>
      </Variant>
    </>
  );
}
