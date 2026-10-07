"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetPanel,
  SheetTitle,
  SheetTrigger,
} from "~/ui/sheet";

export function SheetSection() {
  return (
    <>
      <Variant title="Sides">
        <div className="flex flex-wrap gap-2">
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>
              Right
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Inventory</SheetTitle>
                <SheetDescription>Manage your profile items.</SheetDescription>
              </SheetHeader>
              <SheetPanel>
                <p className="text-muted-foreground text-sm">
                  Items list goes here.
                </p>
              </SheetPanel>
            </SheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>
              Left
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>Navigation</SheetTitle>
                <SheetDescription>Browse the sidebar.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>
              Top
            </SheetTrigger>
            <SheetContent side="top">
              <SheetHeader>
                <SheetTitle>Notifications</SheetTitle>
                <SheetDescription>Recent alerts and updates.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>
              Bottom
            </SheetTrigger>
            <SheetContent side="bottom">
              <SheetHeader>
                <SheetTitle>Quick Actions</SheetTitle>
                <SheetDescription>Common profile actions.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>
      </Variant>
      <Variant title="Inset variant">
        <Sheet>
          <SheetTrigger render={<Button size="sm" variant="ghost" />}>
            Inset Right
          </SheetTrigger>
          <SheetContent side="right" variant="inset">
            <SheetHeader>
              <SheetTitle>Inset Sheet</SheetTitle>
              <SheetDescription>Rounded with padding.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </Variant>
    </>
  );
}
