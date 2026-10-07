"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Input } from "~/ui/input";
import { Label } from "~/ui/label";
import { Textarea } from "~/ui/textarea";

export function LabelSection() {
  return (
    <Variant title="Label Pairings">
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="label-input-demo">Full Name</Label>
          <Input id="label-input-demo" placeholder="Enter name..." />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="label-textarea-demo">Bio</Label>
          <Textarea
            id="label-textarea-demo"
            placeholder="Tell us about yourself..."
            rows={3}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="label-email-demo">Email</Label>
          <Input
            id="label-email-demo"
            placeholder="you@example.com"
            type="email"
          />
        </div>
      </div>
    </Variant>
  );
}
