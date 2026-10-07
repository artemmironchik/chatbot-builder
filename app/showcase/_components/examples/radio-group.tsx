"use client";

import { Label } from "~/ui/label";
import { Radio, RadioGroup } from "~/ui/radio-group";

export function RadioGroupSection() {
  return (
    <RadioGroup defaultValue="option-1">
      <Label className="flex items-center gap-2">
        <Radio value="option-1" /> Option One
      </Label>
      <Label className="flex items-center gap-2">
        <Radio value="option-2" /> Option Two
      </Label>
      <Label className="flex items-center gap-2">
        <Radio value="option-3" /> Option Three
      </Label>
    </RadioGroup>
  );
}
