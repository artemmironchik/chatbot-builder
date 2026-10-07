"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Tour,
  TourArrow,
  TourClose,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourPortal,
  TourPrev,
  TourSpotlight,
  TourSpotlightRing,
  TourStep,
  TourStepCounter,
  TourTitle,
} from "~/ui/tour";

export function TourSection() {
  return (
    <>
      <Variant title="Default">
        <TourDefault />
      </Variant>

      <Variant title="With Skip">
        <TourWithSkip />
      </Variant>
    </>
  );
}

function TourDefault() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-96 flex-col items-center justify-center gap-8 p-8">
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <h1 className="font-bold text-2xl" id="tour-welcome-title">
            Welcome to Your Dashboard
          </h1>
          <p className="text-center text-muted-foreground">
            Take a quick tour to explore key features
          </p>
        </div>
        <Button id="tour-start-btn" onClick={() => setOpen(true)}>
          Start Tour
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border p-4 text-center" id="tour-feature-1">
          <h3 className="font-semibold">Analytics</h3>
          <p className="text-muted-foreground text-sm">
            Track your performance
          </p>
        </div>
        <div className="rounded-lg border p-4 text-center" id="tour-feature-2">
          <h3 className="font-semibold">Projects</h3>
          <p className="text-muted-foreground text-sm">Manage active work</p>
        </div>
        <div className="rounded-lg border p-4 text-center" id="tour-feature-3">
          <h3 className="font-semibold">Team</h3>
          <p className="text-muted-foreground text-sm">
            Collaborate with others
          </p>
        </div>
      </div>
      <Tour
        onOpenChange={setOpen}
        open={open}
        stepFooter={
          <TourFooter>
            <div className="flex w-full items-center justify-between">
              <TourStepCounter />
              <div className="flex gap-2">
                <TourPrev />
                <TourNext />
              </div>
            </div>
          </TourFooter>
        }
      >
        <TourPortal>
          <TourSpotlight />
          <TourSpotlightRing />
          <TourStep align="center" side="bottom" target="#tour-welcome-title">
            <TourHeader>
              <TourTitle>Welcome!</TourTitle>
              <TourDescription>
                Let&apos;s walk through the main features in a few steps.
              </TourDescription>
            </TourHeader>
            <TourClose />
          </TourStep>
          <TourStep align="center" side="top" target="#tour-feature-1">
            <TourArrow />
            <TourHeader>
              <TourTitle>Analytics Dashboard</TourTitle>
              <TourDescription>
                View real-time insights and track KPIs with interactive charts.
              </TourDescription>
            </TourHeader>
            <TourClose />
          </TourStep>
          <TourStep align="center" side="top" target="#tour-feature-2">
            <TourArrow />
            <TourHeader>
              <TourTitle>Project Management</TourTitle>
              <TourDescription>
                Create and track projects with powerful task management tools.
              </TourDescription>
            </TourHeader>
            <TourClose />
          </TourStep>
          <TourStep align="center" side="top" target="#tour-feature-3">
            <TourArrow />
            <TourHeader>
              <TourTitle>Team Collaboration</TourTitle>
              <TourDescription>
                Invite members, assign roles, and collaborate seamlessly.
              </TourDescription>
            </TourHeader>
            <TourClose />
          </TourStep>
        </TourPortal>
      </Tour>
    </div>
  );
}

function TourWithSkip() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-6 p-8">
      <div className="flex flex-col items-center gap-2">
        <h2 className="font-semibold text-lg" id="tour-skip-title">
          Feature Overview
        </h2>
        <p className="text-muted-foreground text-sm" id="tour-skip-desc">
          Explore at your own pace
        </p>
      </div>
      <Button
        id="tour-skip-btn"
        onClick={() => setOpen(true)}
        variant="outline"
      >
        Take a Tour
      </Button>
      <Tour
        onOpenChange={setOpen}
        open={open}
        stepFooter={
          <TourFooter>
            <div className="flex w-full items-center justify-between">
              <TourStepCounter />
              <div className="flex gap-2">
                <TourPrev />
                <TourNext />
              </div>
            </div>
          </TourFooter>
        }
      >
        <TourPortal>
          <TourSpotlight />
          <TourSpotlightRing />
          <TourStep align="center" side="bottom" target="#tour-skip-title">
            <TourHeader>
              <TourTitle>Step 1</TourTitle>
              <TourDescription>
                This is the first stop on your tour.
              </TourDescription>
            </TourHeader>
            <TourClose />
          </TourStep>
          <TourStep align="center" side="bottom" target="#tour-skip-desc">
            <TourArrow />
            <TourHeader>
              <TourTitle>Step 2</TourTitle>
              <TourDescription>
                You can navigate freely or close at any time.
              </TourDescription>
            </TourHeader>
            <TourClose />
          </TourStep>
        </TourPortal>
      </Tour>
    </div>
  );
}
