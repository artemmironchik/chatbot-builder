"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Label } from "~/ui/label";
import { Stack, StackItem } from "~/ui/stack";

export function StackSection() {
  return (
    <Variant title="Expand on Hover vs Static">
      <div className="grid grid-cols-2 gap-8">
        <div className="flex flex-col items-center gap-3">
          <Label render={<span />} variant="sublabel">
            Expand on hover
          </Label>
          <Stack className="w-90" expandOnHover>
            <StackItem className="flex flex-col gap-2">
              <h3 className="font-semibold">Notification 1</h3>
              <p className="text-muted-foreground text-sm">
                Your deployment was successful
              </p>
            </StackItem>
            <StackItem className="flex flex-col gap-2">
              <h3 className="font-semibold">Notification 2</h3>
              <p className="text-muted-foreground text-sm">
                New message from John Doe
              </p>
            </StackItem>
            <StackItem className="flex flex-col gap-2">
              <h3 className="font-semibold">Notification 3</h3>
              <p className="text-muted-foreground text-sm">
                Update available for your app
              </p>
            </StackItem>
          </Stack>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Label render={<span />} variant="sublabel">
            Static (no expand)
          </Label>
          <Stack className="w-90" expandOnHover={false}>
            <StackItem className="flex flex-col gap-2">
              <h3 className="font-semibold">Static Stack</h3>
              <p className="text-muted-foreground text-sm">
                This stack doesn&apos;t expand on hover
              </p>
            </StackItem>
            <StackItem className="flex flex-col gap-2">
              <h3 className="font-semibold">Item 2</h3>
              <p className="text-muted-foreground text-sm">
                The stacking effect remains constant
              </p>
            </StackItem>
            <StackItem className="flex flex-col gap-2">
              <h3 className="font-semibold">Item 3</h3>
              <p className="text-muted-foreground text-sm">
                Perfect for permanent visual hierarchy
              </p>
            </StackItem>
          </Stack>
        </div>
      </div>
    </Variant>
  );
}
