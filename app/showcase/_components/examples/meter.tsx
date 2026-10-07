"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Meter, MeterIndicator, MeterTrack } from "~/ui/meter";

export function MeterSection() {
  return (
    <>
      <Variant title="Low (20%)">
        <Meter max={100} value={20}>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </Variant>
      <Variant title="Medium (60%)">
        <Meter max={100} value={60}>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </Variant>
      <Variant title="High (90%)">
        <Meter max={100} value={90}>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </Variant>
    </>
  );
}
