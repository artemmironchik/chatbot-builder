"use client";

import { Checkbox } from "~/ui/checkbox";
import { CheckboxGroup } from "~/ui/checkbox-group";
import { Label } from "~/ui/label";

export function CheckboxGroupSection() {
  return (
    <CheckboxGroup>
      <Label className="flex items-center gap-2">
        <Checkbox /> Strength
      </Label>
      <Label className="flex items-center gap-2">
        <Checkbox defaultChecked /> Dexterity
      </Label>
      <Label className="flex items-center gap-2">
        <Checkbox /> Constitution
      </Label>
    </CheckboxGroup>
  );
}
