"use client";

import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  InfoIcon,
  SparklesIcon,
} from "lucide-react";
import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  Banner,
  BannerActions,
  BannerClose,
  BannerContent,
  BannerDescription,
  BannerIcon,
  Banners,
  BannerTitle,
  useBanners,
} from "~/ui/banner";
import { Button } from "~/ui/button";

export function BannerSection() {
  const [open, setOpen] = useState(true);

  return (
    <>
      <Variant title="Default">
        <Banner onOpenChange={setOpen} open={open}>
          <BannerIcon>
            <InfoIcon />
          </BannerIcon>
          <BannerContent>
            <BannerTitle>New update available</BannerTitle>
            <BannerDescription>
              A new version of the app is available. Update now to get the
              latest features.
            </BannerDescription>
          </BannerContent>
          <BannerActions>
            <Button size="sm">Update now</Button>
            <BannerClose />
          </BannerActions>
        </Banner>
        {!open && (
          <Button onClick={() => setOpen(true)} size="sm" variant="outline">
            Show banner
          </Button>
        )}
      </Variant>

      <Variant title="Variants">
        <div className="flex flex-col gap-2">
          <Banner className="relative border" defaultOpen variant="info">
            <BannerIcon>
              <InfoIcon />
            </BannerIcon>
            <BannerContent>
              <BannerTitle>Info</BannerTitle>
              <BannerDescription>Informational message.</BannerDescription>
            </BannerContent>
            <BannerClose />
          </Banner>
          <Banner className="relative border" defaultOpen variant="success">
            <BannerIcon>
              <CheckCircleIcon />
            </BannerIcon>
            <BannerContent>
              <BannerTitle>Success</BannerTitle>
              <BannerDescription>Changes saved successfully.</BannerDescription>
            </BannerContent>
            <BannerClose />
          </Banner>
          <Banner className="relative border" defaultOpen variant="warning">
            <BannerIcon>
              <AlertTriangleIcon />
            </BannerIcon>
            <BannerContent>
              <BannerTitle>Warning</BannerTitle>
              <BannerDescription>Review your changes.</BannerDescription>
            </BannerContent>
            <BannerClose />
          </Banner>
          <Banner className="relative border" defaultOpen variant="destructive">
            <BannerIcon>
              <AlertCircleIcon />
            </BannerIcon>
            <BannerContent>
              <BannerTitle>Error</BannerTitle>
              <BannerDescription>Session is about to expire.</BannerDescription>
            </BannerContent>
            <BannerClose />
          </Banner>
        </div>
      </Variant>

      <Variant title="No Title">
        <div className="flex flex-col gap-2">
          <Banner className="relative border" defaultOpen variant="info">
            <BannerIcon>
              <InfoIcon />
            </BannerIcon>
            <BannerContent>
              <BannerDescription>
                Your session will expire in 5 minutes.
              </BannerDescription>
            </BannerContent>
            <BannerClose />
          </Banner>
          <Banner className="relative border" defaultOpen variant="success">
            <BannerIcon>
              <CheckCircleIcon />
            </BannerIcon>
            <BannerContent>
              <BannerDescription>
                Profile updated successfully.
              </BannerDescription>
            </BannerContent>
            <BannerClose />
          </Banner>
          <Banner className="relative border" defaultOpen variant="warning">
            <BannerIcon>
              <AlertTriangleIcon />
            </BannerIcon>
            <BannerContent>
              <BannerDescription>
                Unsaved changes will be lost.
              </BannerDescription>
            </BannerContent>
            <BannerClose />
          </Banner>
          <Banner className="relative border" defaultOpen variant="destructive">
            <BannerIcon>
              <AlertCircleIcon />
            </BannerIcon>
            <BannerContent>
              <BannerDescription>
                Unable to connect to the server.
              </BannerDescription>
            </BannerContent>
            <BannerClose />
          </Banner>
        </div>
      </Variant>

      <Variant title="Inline Header">
        <div className="flex flex-col gap-2">
          <Banner
            className="relative flex-col items-start border"
            defaultOpen
            variant="info"
          >
            <div className="flex w-full items-center gap-3">
              <BannerIcon>
                <InfoIcon />
              </BannerIcon>
              <BannerTitle className="flex-1">
                New features available
              </BannerTitle>
              <BannerClose />
            </div>
            <BannerDescription className="pl-7">
              We've added new tools to improve your workflow. Check them out in
              settings.
            </BannerDescription>
          </Banner>
          <Banner
            className="relative flex-col items-start border"
            defaultOpen
            variant="warning"
          >
            <div className="flex w-full items-center gap-3">
              <BannerIcon>
                <AlertTriangleIcon />
              </BannerIcon>
              <BannerTitle className="flex-1">
                Maintenance scheduled
              </BannerTitle>
              <BannerClose />
            </div>
            <BannerDescription className="pl-7">
              The system will be down Saturday 2–4 AM UTC. Save your work
              beforehand.
            </BannerDescription>
          </Banner>
          <Banner
            className="relative flex-col items-start border"
            defaultOpen
            variant="destructive"
          >
            <div className="flex w-full items-center gap-3">
              <BannerIcon>
                <AlertCircleIcon />
              </BannerIcon>
              <BannerTitle className="flex-1">Account suspended</BannerTitle>
              <BannerClose />
            </div>
            <BannerDescription className="pl-7">
              Your account has been suspended. Contact support to resolve the
              issue.
            </BannerDescription>
          </Banner>
        </div>
      </Variant>

      <Variant title="Queue (Stacked)">
        <Banners maxVisible={1}>
          <BannerQueueControls />
        </Banners>
      </Variant>
    </>
  );
}

function BannerQueueControls() {
  const { onBannerAdd, banners } = useBanners();

  function addInfo() {
    onBannerAdd({
      content: (
        <>
          <BannerIcon>
            <InfoIcon />
          </BannerIcon>
          <BannerContent>
            <BannerTitle>Information</BannerTitle>
            <BannerDescription>An informational message.</BannerDescription>
          </BannerContent>
          <BannerClose />
        </>
      ),
      variant: "info",
    });
  }

  function addSuccess() {
    onBannerAdd({
      content: (
        <>
          <BannerIcon>
            <CheckCircleIcon />
          </BannerIcon>
          <BannerContent>
            <BannerTitle>Success</BannerTitle>
            <BannerDescription>Changes saved successfully.</BannerDescription>
          </BannerContent>
          <BannerClose />
        </>
      ),
      variant: "success",
    });
  }

  function addPriority() {
    onBannerAdd({
      content: (
        <>
          <BannerIcon>
            <SparklesIcon />
          </BannerIcon>
          <BannerContent>
            <BannerTitle>High Priority</BannerTitle>
            <BannerDescription>Jumps to front of queue.</BannerDescription>
          </BannerContent>
          <BannerClose />
        </>
      ),
      priority: 10,
      variant: "info",
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-muted-foreground text-xs">
        {banners.length} banner{banners.length === 1 ? "" : "s"} in queue
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={addInfo} size="sm" variant="outline">
          Add Info
        </Button>
        <Button onClick={addSuccess} size="sm" variant="outline">
          Add Success
        </Button>
        <Button onClick={addPriority} size="sm" variant="outline">
          Add Priority
        </Button>
      </div>
    </div>
  );
}
