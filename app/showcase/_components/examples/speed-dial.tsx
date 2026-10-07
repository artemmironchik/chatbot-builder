"use client";

import {
  CopyIcon,
  HeartIcon,
  MessageSquareIcon,
  PlusIcon,
  Share2Icon,
} from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Label } from "~/ui/label";
import {
  SpeedDial,
  SpeedDialAction,
  SpeedDialContent,
  SpeedDialItem,
  SpeedDialLabel,
  SpeedDialTrigger,
} from "~/ui/speed-dial";
import { toasts } from "~/ui/toast";

export function SpeedDialSection() {
  return (
    <Variant title="Variants">
      <div className="grid grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            Default (click to open)
          </Label>
          <div className="flex h-32 items-end justify-end">
            <SpeedDial>
              <SpeedDialTrigger className="transition-transform duration-200 ease-out data-[state=closed]:rotate-0 data-[state=open]:rotate-135">
                <PlusIcon />
              </SpeedDialTrigger>
              <SpeedDialContent>
                <SpeedDialItem>
                  <SpeedDialLabel className="sr-only">Share</SpeedDialLabel>
                  <SpeedDialAction
                    onSelect={() =>
                      toasts.add({ title: "Shared", type: "success" })
                    }
                  >
                    <Share2Icon />
                  </SpeedDialAction>
                </SpeedDialItem>
                <SpeedDialItem>
                  <SpeedDialLabel className="sr-only">Copy</SpeedDialLabel>
                  <SpeedDialAction
                    onSelect={() =>
                      toasts.add({ title: "Copied", type: "success" })
                    }
                  >
                    <CopyIcon />
                  </SpeedDialAction>
                </SpeedDialItem>
                <SpeedDialItem>
                  <SpeedDialLabel className="sr-only">Like</SpeedDialLabel>
                  <SpeedDialAction
                    onSelect={() =>
                      toasts.add({ title: "Liked", type: "success" })
                    }
                  >
                    <HeartIcon />
                  </SpeedDialAction>
                </SpeedDialItem>
              </SpeedDialContent>
            </SpeedDial>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            With visible labels
          </Label>
          <div className="flex h-40 items-end justify-end">
            <SpeedDial>
              <SpeedDialTrigger className="transition-transform duration-200 ease-out data-[state=closed]:rotate-0 data-[state=open]:rotate-45">
                <PlusIcon />
              </SpeedDialTrigger>
              <SpeedDialContent>
                <SpeedDialItem>
                  <SpeedDialLabel>Comment</SpeedDialLabel>
                  <SpeedDialAction
                    onSelect={() =>
                      toasts.add({ title: "Comment added", type: "success" })
                    }
                  >
                    <MessageSquareIcon />
                  </SpeedDialAction>
                </SpeedDialItem>
                <SpeedDialItem>
                  <SpeedDialLabel>Share</SpeedDialLabel>
                  <SpeedDialAction
                    onSelect={() =>
                      toasts.add({ title: "Shared", type: "success" })
                    }
                  >
                    <Share2Icon />
                  </SpeedDialAction>
                </SpeedDialItem>
                <SpeedDialItem>
                  <SpeedDialLabel>Like</SpeedDialLabel>
                  <SpeedDialAction
                    onSelect={() =>
                      toasts.add({ title: "Liked", type: "success" })
                    }
                  >
                    <HeartIcon />
                  </SpeedDialAction>
                </SpeedDialItem>
              </SpeedDialContent>
            </SpeedDial>
          </div>
        </div>
      </div>
    </Variant>
  );
}
