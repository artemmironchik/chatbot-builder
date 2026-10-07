"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/ui/alert-dialog";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
import { Field, FieldLabel } from "~/ui/field";
import { Form } from "~/ui/form";
import { Input } from "~/ui/input";
import { Textarea } from "~/ui/textarea";

function DialogFromMenu() {
  const [dialogOpen, setDialogOpen] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          Open menu
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => setDialogOpen(true)}>
            Open dialog
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog onOpenChange={setDialogOpen} open={dialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>Change your preferences</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Close</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CloseConfirmationDialog() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [value, setValue] = useState("");
  return (
    <Dialog
      onOpenChange={(o) => {
        if (!o && value) {
          setConfirmOpen(true);
        } else {
          setDialogOpen(o);
        }
      }}
      open={dialogOpen}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        Compose
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>New message</DialogTitle>
          <DialogDescription>Type something and try closing.</DialogDescription>
        </DialogHeader>
        <Form className="contents">
          <DialogPanel>
            <Field>
              <Textarea
                onChange={(e) => setValue(e.target.value)}
                value={value}
              />
            </Field>
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancel
            </DialogClose>
            <Button
              onClick={() => {
                setValue("");
                setDialogOpen(false);
              }}
            >
              Send
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>

      <AlertDialog onOpenChange={setConfirmOpen} open={confirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Your message will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="ghost" />}>
              Go back
            </AlertDialogClose>
            <Button
              onClick={() => {
                setConfirmOpen(false);
                setValue("");
                setDialogOpen(false);
              }}
            >
              Discard
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}

export function DialogSection() {
  return (
    <>
      <Variant title="Default">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            Open Dialog
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <Form className="contents">
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>
                  Make changes to your profile here. Click save when you're
                  done.
                </DialogDescription>
              </DialogHeader>
              <DialogPanel className="grid gap-4">
                <Field>
                  <FieldLabel>Name</FieldLabel>
                  <Input defaultValue="Margaret Welsh" type="text" />
                </Field>
                <Field>
                  <FieldLabel>Username</FieldLabel>
                  <Input defaultValue="@maggie.welsh" type="text" />
                </Field>
              </DialogPanel>
              <DialogFooter>
                <DialogClose render={<Button variant="ghost" />}>
                  Cancel
                </DialogClose>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </Form>
          </DialogContent>
        </Dialog>
      </Variant>
      <Variant title="Centered">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            Centered Dialog
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm" position="center">
            <Form className="contents">
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>
                  This dialog is fully centered on screen.
                </DialogDescription>
              </DialogHeader>
              <DialogPanel className="grid gap-4">
                <Field>
                  <FieldLabel>Name</FieldLabel>
                  <Input defaultValue="Margaret Welsh" type="text" />
                </Field>
                <Field>
                  <FieldLabel>Username</FieldLabel>
                  <Input defaultValue="@maggie.welsh" type="text" />
                </Field>
              </DialogPanel>
              <DialogFooter>
                <DialogClose render={<Button variant="ghost" />}>
                  Cancel
                </DialogClose>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </Form>
          </DialogContent>
        </Dialog>
      </Variant>
      <Variant title="Bare Footer">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            Bare Footer
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <Form className="contents">
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>
                  Make changes to your profile here. Click save when you're
                  done.
                </DialogDescription>
              </DialogHeader>
              <DialogPanel className="grid gap-4">
                <Field>
                  <FieldLabel>Name</FieldLabel>
                  <Input defaultValue="Margaret Welsh" type="text" />
                </Field>
                <Field>
                  <FieldLabel>Username</FieldLabel>
                  <Input defaultValue="@maggie.welsh" type="text" />
                </Field>
              </DialogPanel>
              <DialogFooter variant="bare">
                <DialogClose render={<Button variant="ghost" />}>
                  Cancel
                </DialogClose>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </Form>
          </DialogContent>
        </Dialog>
      </Variant>
      <Variant title="Scrollable Content">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            Terms & Conditions
          </DialogTrigger>
          <DialogContent className="sm:max-w-md" showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Terms & Conditions</DialogTitle>
            </DialogHeader>
            <DialogPanel>
              <div className="flex flex-col gap-4 [&_strong]:font-semibold [&_strong]:text-foreground">
                <div className="flex flex-col gap-1">
                  <p>
                    <strong>Acceptance of Terms</strong>
                  </p>
                  <p>
                    By accessing and using this website, users agree to comply
                    with and be bound by these Terms of Service. Users who do
                    not agree with these terms should discontinue use of the
                    website immediately.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p>
                    <strong>User Account Responsibilities</strong>
                  </p>
                  <p>
                    Users are responsible for maintaining the confidentiality of
                    their account credentials. Any activities occurring under a
                    user's account are the sole responsibility of the account
                    holder.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p>
                    <strong>Content Usage and Restrictions</strong>
                  </p>
                  <p>
                    The website and its original content are protected by
                    intellectual property laws. Users may not reproduce,
                    distribute, modify, or commercially exploit any content
                    without explicit written permission.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p>
                    <strong>Limitation of Liability</strong>
                  </p>
                  <p>
                    The website provides content "as is" without any warranties.
                    The website owners shall not be liable for damages arising
                    from user interactions with the platform.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p>
                    <strong>User Conduct Guidelines</strong>
                  </p>
                  <ul className="list-disc pl-6">
                    <li>Not upload harmful or malicious content</li>
                    <li>Respect the rights of other users</li>
                    <li>
                      Avoid activities that could disrupt website functionality
                    </li>
                    <li>Comply with applicable local and international laws</li>
                  </ul>
                </div>
                <div className="flex flex-col gap-1">
                  <p>
                    <strong>Modifications to Terms</strong>
                  </p>
                  <p>
                    The website reserves the right to modify these terms at any
                    time. Continued use of the website after changes constitutes
                    acceptance of the new terms.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p>
                    <strong>Termination Clause</strong>
                  </p>
                  <p>
                    The website may terminate or suspend user access without
                    prior notice for violations of these terms.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p>
                    <strong>Governing Law</strong>
                  </p>
                  <p>
                    These terms are governed by the laws of the jurisdiction
                    where the website is primarily operated.
                  </p>
                </div>
              </div>
            </DialogPanel>
            <DialogFooter>
              <DialogClose render={<Button variant="ghost" />}>
                Cancel
              </DialogClose>
              <Button type="button">I agree</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Variant>
      <Variant title="Open from Menu">
        <DialogFromMenu />
      </Variant>
      <Variant title="Nested Dialogs">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            Open parent
          </DialogTrigger>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Manage team member</DialogTitle>
              <DialogDescription>
                View and manage a user in your team.
              </DialogDescription>
            </DialogHeader>
            <DialogPanel className="grid gap-4">
              <div className="grid gap-1">
                <p className="text-muted-foreground text-sm">Name</p>
                <p className="font-medium text-sm">Bora Baloglu</p>
              </div>
              <div className="grid gap-1">
                <p className="text-muted-foreground text-sm">Email</p>
                <p className="font-medium text-sm">bora@example.com</p>
              </div>
            </DialogPanel>
            <DialogFooter>
              <Dialog>
                <DialogTrigger render={<Button variant="outline" />}>
                  Edit details
                </DialogTrigger>
                <DialogContent showCloseButton={false}>
                  <DialogHeader>
                    <DialogTitle>Edit details</DialogTitle>
                    <DialogDescription>
                      Make changes to the member's information.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogPanel className="grid gap-4">
                    <Field>
                      <FieldLabel>Name</FieldLabel>
                      <Input defaultValue="Bora Baloglu" type="text" />
                    </Field>
                    <Field>
                      <FieldLabel>Email</FieldLabel>
                      <Input defaultValue="bora@example.com" type="text" />
                    </Field>
                  </DialogPanel>
                  <DialogFooter>
                    <DialogClose render={<Button variant="ghost" />}>
                      Cancel
                    </DialogClose>
                    <Button type="submit">Save changes</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Variant>
      <Variant title="Close Confirmation">
        <CloseConfirmationDialog />
      </Variant>
    </>
  );
}
