"use client";

import { Checkbox } from "~/ui/checkbox";
import { Label } from "~/ui/label";
import { Switch } from "~/ui/switch";

export function SwitchCheckboxSection() {
  return (
    <>
      <div className="flex flex-col gap-3">
        <Label className="flex items-center gap-3">
          <Switch /> Off
        </Label>
        <Label className="flex items-center gap-3">
          <Switch defaultChecked /> On
        </Label>
        <Label className="flex items-center gap-3">
          <Switch disabled /> Disabled
        </Label>
      </div>
      <div className="flex flex-col gap-3">
        <Label className="flex items-center gap-3">
          <Checkbox /> Unchecked
        </Label>
        <Label className="flex items-center gap-3">
          <Checkbox defaultChecked /> Checked
        </Label>
        <Label className="flex items-center gap-3">
          <Checkbox disabled /> Disabled
        </Label>
        <Label className="flex items-center gap-3">
          <Checkbox indeterminate /> Indeterminate
        </Label>
      </div>
    </>
  );
}
