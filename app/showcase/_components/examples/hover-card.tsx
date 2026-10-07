"use client";

import { CalendarDaysIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Avatar, AvatarFallback, AvatarImage } from "~/ui/avatars";
import { Button } from "~/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "~/ui/hover-card";

export function HoverCardSection() {
  return (
    <>
      <Variant title="Default">
        <HoverCard>
          <HoverCardTrigger
            render={<Button className="text-info underline" variant="link" />}
          >
            @vercel
          </HoverCardTrigger>
          <HoverCardContent side="bottom">
            <div className="flex gap-3">
              <Avatar>
                <AvatarImage src="https://github.com/vercel.png" />
                <AvatarFallback>VC</AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-1">
                <p className="font-semibold text-sm">@vercel</p>
                <p className="text-muted-foreground text-xs">
                  The platform for frontend developers.
                </p>
                <div className="mt-1 flex items-center gap-1 text-muted-foreground text-xs">
                  <CalendarDaysIcon className="size-3" />
                  <span>Joined December 2011</span>
                </div>
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>
      </Variant>

      <Variant title="Side: top">
        <HoverCard>
          <HoverCardTrigger render={<Button size="sm" variant="outline" />}>
            Hover me
          </HoverCardTrigger>
          <HoverCardContent side="top">
            <p className="text-sm">
              This card appears above the trigger element.
            </p>
          </HoverCardContent>
        </HoverCard>
      </Variant>

      <Variant title="Align: start">
        <HoverCard>
          <HoverCardTrigger render={<Button size="sm" variant="outline" />}>
            Align start
          </HoverCardTrigger>
          <HoverCardContent align="start" side="bottom">
            <div className="flex flex-col gap-1">
              <p className="font-medium text-sm">Quick preview</p>
              <p className="text-muted-foreground text-xs">
                Content aligned to the start of the trigger.
              </p>
            </div>
          </HoverCardContent>
        </HoverCard>
      </Variant>
    </>
  );
}
