"use client";

import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  CopyIcon,
  ItalicIcon,
  LinkIcon,
  RedoIcon,
  ShareIcon,
  StrikethroughIcon,
  UnderlineIcon,
  UndoIcon,
} from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import { Label } from "~/ui/label";
import { Toggle } from "~/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "~/ui/toggle-group";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
} from "~/ui/toolbar";

export function ToolbarSection() {
  return (
    <Variant title="Variants">
      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            Text Formatting
          </Label>
          <Toolbar>
            <ToolbarGroup>
              <ToolbarButton render={<Toggle size="sm" />}>
                <BoldIcon />
              </ToolbarButton>
              <ToolbarButton render={<Toggle size="sm" />}>
                <ItalicIcon />
              </ToolbarButton>
              <ToolbarButton render={<Toggle size="sm" />}>
                <UnderlineIcon />
              </ToolbarButton>
              <ToolbarButton render={<Toggle size="sm" />}>
                <StrikethroughIcon />
              </ToolbarButton>
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarGroup>
              <ToolbarButton render={<Button size="sm" variant="ghost" />}>
                <UndoIcon />
              </ToolbarButton>
              <ToolbarButton render={<Button size="sm" variant="ghost" />}>
                <RedoIcon />
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        </div>

        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            Alignment + Mixed Controls
          </Label>
          <Toolbar>
            <ToggleGroup defaultValue={["left"]} size="sm">
              <ToolbarButton render={<ToggleGroupItem value="left" />}>
                <AlignLeftIcon />
              </ToolbarButton>
              <ToolbarButton render={<ToggleGroupItem value="center" />}>
                <AlignCenterIcon />
              </ToolbarButton>
              <ToolbarButton render={<ToggleGroupItem value="right" />}>
                <AlignRightIcon />
              </ToolbarButton>
            </ToggleGroup>
            <ToolbarSeparator />
            <ToolbarGroup>
              <ToolbarButton render={<Button size="sm" variant="ghost" />}>
                <LinkIcon />
              </ToolbarButton>
              <ToolbarButton render={<Button size="sm" variant="ghost" />}>
                <CopyIcon />
              </ToolbarButton>
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarLink href="#">Help</ToolbarLink>
          </Toolbar>
        </div>

        <div className="flex flex-col gap-2">
          <Label render={<span />} variant="sublabel">
            With Action Buttons
          </Label>
          <Toolbar>
            <ToolbarGroup>
              <ToolbarButton render={<Toggle size="sm" />}>
                <BoldIcon />
              </ToolbarButton>
              <ToolbarButton render={<Toggle size="sm" />}>
                <ItalicIcon />
              </ToolbarButton>
              <ToolbarButton render={<Toggle size="sm" />}>
                <UnderlineIcon />
              </ToolbarButton>
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarButton render={<Button size="sm" variant="outline" />}>
              <ShareIcon />
              Share
            </ToolbarButton>
            <ToolbarButton render={<Button size="sm" />}>Save</ToolbarButton>
          </Toolbar>
        </div>
      </div>
    </Variant>
  );
}
