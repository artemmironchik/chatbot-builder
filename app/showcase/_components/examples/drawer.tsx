"use client";

import {
  CopyIcon,
  SettingsIcon,
  ShareIcon,
  ShieldIcon,
  SwordIcon,
  TrashIcon,
  UserIcon,
} from "lucide-react";
import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
  DialogTrigger,
} from "~/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerMenu,
  DrawerMenuCheckboxItem,
  DrawerMenuGroup,
  DrawerMenuGroupLabel,
  DrawerMenuItem,
  DrawerMenuRadioGroup,
  DrawerMenuRadioItem,
  DrawerMenuSeparator,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "~/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";

import { useMediaQuery } from "~/hooks/use-media-query";

function DrawerSnapPointsDemo() {
  const [snap, setSnap] = useState<number | string | null>(0.4);
  return (
    <Drawer
      onSnapPointChange={(val) => setSnap(val)}
      snapPoint={snap}
      snapPoints={[0.4, 0.7, 1]}
    >
      <DrawerTrigger render={<Button size="sm" variant="outline" />}>
        3 Snap Points
      </DrawerTrigger>
      <DrawerPopup showBar>
        <DrawerHeader>
          <DrawerTitle>Snap Points</DrawerTitle>
          <DrawerDescription>
            Snaps at 40%, 70%, and 100%. Current:{" "}
            {snap == null
              ? "—"
              : `${typeof snap === "number" ? `${snap * 100}%` : snap}`}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerPanel>
          <div className="space-y-3">
            {Array.from({ length: 15 }, (_, i) => (
              <div className="rounded-lg border p-3" key={i}>
                <p className="font-medium text-sm">Item #{i + 1}</p>
                <p className="text-muted-foreground text-xs">
                  Drag the bar to snap between points.
                </p>
              </div>
            ))}
          </div>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}

function MobileMenuDemo() {
  const isDesktop = useMediaQuery("md");
  return (
    <Drawer position={isDesktop ? "left" : "bottom"}>
      <DrawerTrigger render={<Button size="sm" variant="outline" />}>
        Mobile Menu
      </DrawerTrigger>
      <DrawerPopup showBar={!isDesktop} showCloseButton={isDesktop}>
        <DrawerHeader>
          <DrawerTitle>Menu</DrawerTitle>
          <DrawerDescription>
            {isDesktop
              ? "Opens from left on desktop."
              : "Bottom sheet on mobile."}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerPanel>
          <DrawerMenu>
            <DrawerMenuGroupLabel>Navigation</DrawerMenuGroupLabel>
            <DrawerClose render={<DrawerMenuItem />}>
              <UserIcon />
              Profile
            </DrawerClose>
            <DrawerClose render={<DrawerMenuItem />}>
              <SwordIcon />
              Team Members
            </DrawerClose>
            <DrawerClose render={<DrawerMenuItem />}>
              <ShieldIcon />
              Projects
            </DrawerClose>
            <DrawerMenuSeparator />
            <DrawerClose render={<DrawerMenuItem />}>
              <SettingsIcon />
              Settings
            </DrawerClose>
          </DrawerMenu>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}

function ResponsiveDialogDemo() {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("md");

  const content = (
    <>
      <p className="text-muted-foreground text-sm">
        This uses a Dialog on desktop and a Drawer on mobile. Resize the window
        to see it switch.
      </p>
      <div className="mt-3 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Team Member</span>
          <span>Sarah Mitchell</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Role</span>
          <span>Product Manager</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Seniority</span>
          <span>Senior</span>
        </div>
      </div>
    </>
  );

  if (isDesktop) {
    return (
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogTrigger render={<Button size="sm" variant="outline" />}>
          Responsive Dialog
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Member Info</DialogTitle>
            <DialogDescription>
              Dialog on desktop, drawer on mobile.
            </DialogDescription>
          </DialogHeader>
          <DialogPanel>{content}</DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Close
            </DialogClose>
            <Button onClick={() => setOpen(false)}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer onOpenChange={setOpen} open={open}>
      <DrawerTrigger render={<Button size="sm" variant="outline" />}>
        Responsive Dialog
      </DrawerTrigger>
      <DrawerPopup showBar>
        <DrawerHeader>
          <DrawerTitle>Member Info</DrawerTitle>
          <DrawerDescription>
            Dialog on desktop, drawer on mobile.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerPanel>{content}</DrawerPanel>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
          <Button onClick={() => setOpen(false)}>Confirm</Button>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}

function ResponsiveMenuDemo() {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("md");

  if (isDesktop) {
    return (
      <DropdownMenu onOpenChange={setOpen} open={open}>
        <DropdownMenuTrigger render={<Button size="sm" variant="outline" />}>
          Responsive Menu
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem>
              <CopyIcon />
              Copy
            </DropdownMenuItem>
            <DropdownMenuItem>
              <ShareIcon />
              Share
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Sort By</DropdownMenuLabel>
            <DropdownMenuRadioGroup defaultValue="name">
              <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="level">Grade</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem defaultChecked indicator="switch">
            Show Details
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <TrashIcon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Drawer onOpenChange={setOpen} open={open}>
      <DrawerTrigger render={<Button size="sm" variant="outline" />}>
        Responsive Menu
      </DrawerTrigger>
      <DrawerPopup showBar>
        <DrawerPanel>
          <DrawerMenu>
            <DrawerMenuGroupLabel>Actions</DrawerMenuGroupLabel>
            <DrawerClose render={<DrawerMenuItem />}>
              <CopyIcon />
              Copy
            </DrawerClose>
            <DrawerClose render={<DrawerMenuItem />}>
              <ShareIcon />
              Share
            </DrawerClose>
            <DrawerMenuSeparator />
            <DrawerMenuGroup>
              <DrawerMenuGroupLabel>Sort By</DrawerMenuGroupLabel>
              <DrawerMenuRadioGroup defaultValue="name">
                <DrawerMenuRadioItem value="name">Name</DrawerMenuRadioItem>
                <DrawerMenuRadioItem value="level">Grade</DrawerMenuRadioItem>
                <DrawerMenuRadioItem value="date">Date</DrawerMenuRadioItem>
              </DrawerMenuRadioGroup>
            </DrawerMenuGroup>
            <DrawerMenuSeparator />
            <DrawerMenuCheckboxItem defaultChecked variant="switch">
              Show Details
            </DrawerMenuCheckboxItem>
            <DrawerMenuSeparator />
            <DrawerMenuItem variant="destructive">
              <TrashIcon />
              Delete
            </DrawerMenuItem>
          </DrawerMenu>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}

export function DrawerSection() {
  return (
    <>
      <Variant title="Positions">
        <div className="flex flex-wrap gap-2">
          <Drawer>
            <DrawerTrigger render={<Button variant="outline" />}>
              Bottom
            </DrawerTrigger>
            <DrawerPopup>
              <DrawerHeader>
                <DrawerTitle>Member Actions</DrawerTitle>
                <DrawerDescription>
                  Quick actions for your team member.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  Drawer content goes here.
                </p>
              </DrawerPanel>
              <DrawerFooter>
                <DrawerClose render={<Button variant="outline" />}>
                  Close
                </DrawerClose>
              </DrawerFooter>
            </DrawerPopup>
          </Drawer>
          <Drawer position="right">
            <DrawerTrigger render={<Button variant="outline" />}>
              Right
            </DrawerTrigger>
            <DrawerPopup>
              <DrawerHeader>
                <DrawerTitle>Side Drawer</DrawerTitle>
                <DrawerDescription>Opens from the right.</DrawerDescription>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  Right drawer content.
                </p>
              </DrawerPanel>
            </DrawerPopup>
          </Drawer>
          <Drawer position="left">
            <DrawerTrigger render={<Button variant="outline" />}>
              Left
            </DrawerTrigger>
            <DrawerPopup>
              <DrawerHeader>
                <DrawerTitle>Navigation</DrawerTitle>
                <DrawerDescription>Opens from the left.</DrawerDescription>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  Left drawer content.
                </p>
              </DrawerPanel>
            </DrawerPopup>
          </Drawer>
          <Drawer position="top">
            <DrawerTrigger render={<Button variant="outline" />}>
              Top
            </DrawerTrigger>
            <DrawerPopup>
              <DrawerHeader>
                <DrawerTitle>Top Drawer</DrawerTitle>
                <DrawerDescription>Opens from the top.</DrawerDescription>
              </DrawerHeader>
            </DrawerPopup>
          </Drawer>
        </div>
      </Variant>
      <Variant title="Popup Variants">
        <div className="flex flex-wrap gap-2">
          <Drawer>
            <DrawerTrigger render={<Button size="sm" variant="ghost" />}>
              Default
            </DrawerTrigger>
            <DrawerPopup>
              <DrawerHeader>
                <DrawerTitle>Default Variant</DrawerTitle>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  Rounded corners.
                </p>
              </DrawerPanel>
            </DrawerPopup>
          </Drawer>
          <Drawer>
            <DrawerTrigger render={<Button size="sm" variant="ghost" />}>
              Straight
            </DrawerTrigger>
            <DrawerPopup variant="straight">
              <DrawerHeader>
                <DrawerTitle>Straight Variant</DrawerTitle>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  No rounded corners.
                </p>
              </DrawerPanel>
            </DrawerPopup>
          </Drawer>
          <Drawer>
            <DrawerTrigger render={<Button size="sm" variant="ghost" />}>
              Inset
            </DrawerTrigger>
            <DrawerPopup variant="inset">
              <DrawerHeader>
                <DrawerTitle>Inset Variant</DrawerTitle>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  Inset with padding.
                </p>
              </DrawerPanel>
            </DrawerPopup>
          </Drawer>
        </div>
      </Variant>
      <Variant title="Drawer Menu">
        <Drawer>
          <DrawerTrigger render={<Button size="sm" variant="outline" />}>
            Menu Drawer
          </DrawerTrigger>
          <DrawerPopup showBar>
            <DrawerHeader>
              <DrawerTitle>Actions</DrawerTitle>
            </DrawerHeader>
            <DrawerPanel>
              <DrawerMenu>
                <DrawerMenuGroupLabel>Team Members</DrawerMenuGroupLabel>
                <DrawerMenuItem>
                  <UserIcon />
                  View Profile
                </DrawerMenuItem>
                <DrawerMenuItem>
                  <SettingsIcon />
                  Settings
                </DrawerMenuItem>
                <DrawerMenuSeparator />
                <DrawerMenuCheckboxItem defaultChecked>
                  Show Status Bar
                </DrawerMenuCheckboxItem>
                <DrawerMenuCheckboxItem defaultChecked variant="switch">
                  Dark Mode
                </DrawerMenuCheckboxItem>
                <DrawerMenuSeparator />
                <DrawerMenuItem variant="destructive">
                  <TrashIcon />
                  Delete Member
                </DrawerMenuItem>
              </DrawerMenu>
            </DrawerPanel>
          </DrawerPopup>
        </Drawer>
      </Variant>
      <Variant title="Close Button & Drag Bar">
        <div className="flex flex-wrap gap-2">
          <Drawer>
            <DrawerTrigger render={<Button size="sm" variant="outline" />}>
              Close Button
            </DrawerTrigger>
            <DrawerPopup showCloseButton>
              <DrawerHeader>
                <DrawerTitle>With Close Button</DrawerTitle>
                <DrawerDescription>
                  Has an X button in the top-right corner.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  Click the X or swipe down to close.
                </p>
              </DrawerPanel>
            </DrawerPopup>
          </Drawer>
          <Drawer>
            <DrawerTrigger render={<Button size="sm" variant="outline" />}>
              Drag Bar
            </DrawerTrigger>
            <DrawerPopup showBar>
              <DrawerHeader>
                <DrawerTitle>With Drag Bar</DrawerTitle>
                <DrawerDescription>
                  Shows a drag handle indicator at the top.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  Grab the bar to drag.
                </p>
              </DrawerPanel>
            </DrawerPopup>
          </Drawer>
          <Drawer>
            <DrawerTrigger render={<Button size="sm" variant="outline" />}>
              Both
            </DrawerTrigger>
            <DrawerPopup showBar showCloseButton>
              <DrawerHeader>
                <DrawerTitle>Bar + Close</DrawerTitle>
              </DrawerHeader>
              <DrawerPanel>
                <p className="text-muted-foreground text-sm">
                  Both drag bar and close button visible.
                </p>
              </DrawerPanel>
            </DrawerPopup>
          </Drawer>
        </div>
      </Variant>
      <Variant title="Scrollable Content">
        <Drawer>
          <DrawerTrigger render={<Button size="sm" variant="outline" />}>
            Scrollable
          </DrawerTrigger>
          <DrawerPopup showBar>
            <DrawerHeader>
              <DrawerTitle>Feature List</DrawerTitle>
              <DrawerDescription>
                Scrollable drawer with many items.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerPanel>
              <div className="space-y-4">
                {Array.from({ length: 20 }, (_, i) => (
                  <div className="rounded-lg border p-3" key={i}>
                    <p className="font-medium text-sm">Feature #{i + 1}</p>
                    <p className="text-muted-foreground text-xs">
                      Grade {(i % 9) + 1} &middot; In Progress
                    </p>
                  </div>
                ))}
              </div>
            </DrawerPanel>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                Close
              </DrawerClose>
              <Button>Add Feature</Button>
            </DrawerFooter>
          </DrawerPopup>
        </Drawer>
      </Variant>
      <Variant title="Snap Points">
        <DrawerSnapPointsDemo />
      </Variant>
      <Variant title="Mobile Menu">
        <MobileMenuDemo />
      </Variant>
      <Variant title="Responsive Dialog">
        <ResponsiveDialogDemo />
      </Variant>
      <Variant title="Responsive Menu">
        <ResponsiveMenuDemo />
      </Variant>
    </>
  );
}
