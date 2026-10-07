"use client";

import { BellIcon, UserIcon, XIcon } from "lucide-react";
import type { ComponentType } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "~/ui/avatars";
import { Button } from "~/ui/button";
import { Field } from "~/ui/field";
import { Form } from "~/ui/form";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverCreateHandle,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "~/ui/popover";
import { Textarea } from "~/ui/textarea";

const popoverHandle = PopoverCreateHandle<ComponentType>();

function PopoverNotificationsContent() {
  return (
    <>
      <PopoverTitle className="text-base">Notifications</PopoverTitle>
      <PopoverDescription>
        You have no new notifications at this time.
      </PopoverDescription>
    </>
  );
}

function PopoverProfileContent() {
  return (
    <div className="w-48">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage
            alt="Mark Andersson"
            src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
          />
          <AvatarFallback>MA</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h4 className="line-clamp-1 font-medium text-sm">Mark Andersson</h4>
          <div className="flex items-center gap-3 text-muted-foreground text-xs">
            Product Designer
          </div>
        </div>
      </div>
      <Button className="mt-3 w-full" size="sm" variant="outline">
        Log out
      </Button>
    </div>
  );
}

function PopoverAnimatedExample() {
  return (
    <div className="flex gap-2">
      <PopoverTrigger
        handle={popoverHandle}
        payload={PopoverNotificationsContent}
        render={<Button aria-label="Notifications" variant="outline" />}
      >
        <BellIcon aria-hidden="true" />
      </PopoverTrigger>
      <PopoverTrigger
        handle={popoverHandle}
        payload={PopoverProfileContent}
        render={<Button aria-label="Profile" variant="outline" />}
      >
        <UserIcon aria-hidden="true" />
      </PopoverTrigger>
      <Popover handle={popoverHandle}>
        {({ payload: Payload }) => (
          <PopoverContent className="min-w-none">
            {Payload !== undefined && <Payload />}
          </PopoverContent>
        )}
      </Popover>
    </div>
  );
}

export function PopoverSection() {
  return (
    <>
      {/* Feedback form */}
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          Open Popover
        </PopoverTrigger>
        <PopoverContent className="w-80" contentClassName="space-y-4">
          <div>
            <PopoverTitle className="text-base">Send us feedback</PopoverTitle>
            <PopoverDescription>
              Let us know how we can improve.
            </PopoverDescription>
          </div>
          <Form>
            <Field>
              <Textarea
                aria-label="Send feedback"
                id="feedback"
                placeholder="How can we improve?"
              />
            </Field>
            <Button type="submit">Send feedback</Button>
          </Form>
        </PopoverContent>
      </Popover>

      {/* With close button */}
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          Notifications
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <PopoverClose
            aria-label="Close"
            className="absolute inset-e-2 top-2"
            render={<Button variant="ghost" />}
          >
            <XIcon />
          </PopoverClose>
          <div className="mb-2">
            <PopoverTitle className="text-base">Notifications</PopoverTitle>
            <PopoverDescription>
              You are all caught up. Good job!
            </PopoverDescription>
          </div>
          <PopoverClose render={<Button variant="outline" />}>
            Close
          </PopoverClose>
        </PopoverContent>
      </Popover>

      {/* Animated multi-trigger */}
      <PopoverAnimatedExample />
    </>
  );
}
