"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import { Field, FieldLabel } from "~/ui/field";
import { Input } from "~/ui/input";
import {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogPanel,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "~/ui/responsive-dialog";

export function ResponsiveDialogSection() {
  return (
    <>
      <Variant title="Default (dialog on desktop, drawer on mobile)">
        <ResponsiveDialog>
          <ResponsiveDialogTrigger
            render={<Button variant="outline">Edit Profile</Button>}
          />
          <ResponsiveDialogContent>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle>Edit profile</ResponsiveDialogTitle>
              <ResponsiveDialogDescription>
                Make changes to your profile here. Click save when done.
              </ResponsiveDialogDescription>
            </ResponsiveDialogHeader>
            <ResponsiveDialogPanel className="grid gap-4">
              <Field>
                <FieldLabel>Name</FieldLabel>
                <Input defaultValue="Pedro Duarte" />
              </Field>
              <Field>
                <FieldLabel>Username</FieldLabel>
                <Input defaultValue="@peduarte" />
              </Field>
            </ResponsiveDialogPanel>
            <ResponsiveDialogFooter>
              <ResponsiveDialogClose
                render={<Button variant="ghost">Cancel</Button>}
              />
              <Button type="submit">Save changes</Button>
            </ResponsiveDialogFooter>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </Variant>

      <Variant title="Custom breakpoint (sm: 640px)">
        <ResponsiveDialog breakpoint={640}>
          <ResponsiveDialogTrigger
            render={<Button variant="outline">Open (sm breakpoint)</Button>}
          />
          <ResponsiveDialogContent>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle>Confirm action</ResponsiveDialogTitle>
              <ResponsiveDialogDescription>
                This dialog switches to a drawer at 640px viewport width.
              </ResponsiveDialogDescription>
            </ResponsiveDialogHeader>
            <ResponsiveDialogFooter>
              <ResponsiveDialogClose
                render={<Button variant="ghost">Cancel</Button>}
              />
              <Button>Continue</Button>
            </ResponsiveDialogFooter>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </Variant>
    </>
  );
}
