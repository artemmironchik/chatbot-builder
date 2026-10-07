"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/ui/frame";
import { Label } from "~/ui/label";

export function FrameSection() {
  return (
    <Variant title="Frame Layouts">
      <div className="grid grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            Two panels
          </Label>
          <Frame>
            <FramePanel>
              <p className="font-medium text-sm">Panel One</p>
              <p className="text-muted-foreground text-sm">
                First panel content.
              </p>
            </FramePanel>
            <FramePanel>
              <p className="font-medium text-sm">Panel Two</p>
              <p className="text-muted-foreground text-sm">
                Second panel content.
              </p>
            </FramePanel>
          </Frame>
        </div>
        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            Three panels with header &amp; footer
          </Label>
          <Frame>
            <FramePanel>
              <FrameHeader>
                <FrameTitle>Overview</FrameTitle>
                <FrameDescription>Project summary</FrameDescription>
              </FrameHeader>
            </FramePanel>
            <FramePanel>
              <p className="font-medium text-sm">Activity</p>
              <p className="text-muted-foreground text-sm">
                Recent commits and deploys.
              </p>
            </FramePanel>
            <FramePanel>
              <FrameFooter>
                <p className="text-muted-foreground text-xs">
                  Last updated 2 min ago
                </p>
              </FrameFooter>
            </FramePanel>
          </Frame>
        </div>
      </div>
    </Variant>
  );
}
