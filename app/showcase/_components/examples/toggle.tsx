"use client";

import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Label } from "~/ui/label";
import { Toggle } from "~/ui/toggle";
import {
  ToggleGroup,
  ToggleGroupItem,
  ToggleGroupSeparator,
} from "~/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/ui/tooltip";

export function ToggleSection() {
  return (
    <>
      <Variant title="Single Toggle">
        <div className="grid grid-cols-3 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Variants
            </Label>
            <div className="flex flex-wrap gap-2">
              <Toggle aria-label="Bold">
                <BoldIcon />
              </Toggle>
              <Toggle aria-label="Italic" variant="outline">
                <ItalicIcon />
              </Toggle>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Sizes
            </Label>
            <div className="flex flex-wrap items-center gap-2">
              <Toggle aria-label="Small" size="sm">
                <BoldIcon />
              </Toggle>
              <Toggle aria-label="Default">
                <BoldIcon />
              </Toggle>
              <Toggle aria-label="Large" size="lg">
                <BoldIcon />
              </Toggle>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Disabled
            </Label>
            <div className="flex flex-wrap gap-2">
              <Toggle aria-label="Disabled" disabled>
                <BoldIcon />
              </Toggle>
              <Toggle aria-label="Pressed Disabled" defaultPressed disabled>
                <ItalicIcon />
              </Toggle>
            </div>
          </div>
        </div>
      </Variant>

      <Variant title="Toggle Group — Sizes">
        <div className="grid grid-cols-3 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Default
            </Label>
            <ToggleGroup defaultValue={["bold"]}>
              <ToggleGroupItem aria-label="Bold" value="bold">
                <BoldIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Italic" value="italic">
                <ItalicIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Underline" value="underline">
                <UnderlineIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Small
            </Label>
            <ToggleGroup defaultValue={["bold"]} size="sm">
              <ToggleGroupItem aria-label="Bold" value="bold">
                <BoldIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Italic" value="italic">
                <ItalicIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Underline" value="underline">
                <UnderlineIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Large
            </Label>
            <ToggleGroup defaultValue={["bold"]} size="lg">
              <ToggleGroupItem aria-label="Bold" value="bold">
                <BoldIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Italic" value="italic">
                <ItalicIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Underline" value="underline">
                <UnderlineIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </Variant>

      <Variant title="Toggle Group — Variants">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Outline
            </Label>
            <ToggleGroup defaultValue={["bold"]} variant="outline">
              <ToggleGroupItem aria-label="Bold" value="bold">
                <BoldIcon />
              </ToggleGroupItem>
              <ToggleGroupSeparator />
              <ToggleGroupItem aria-label="Italic" value="italic">
                <ItalicIcon />
              </ToggleGroupItem>
              <ToggleGroupSeparator />
              <ToggleGroupItem aria-label="Underline" value="underline">
                <UnderlineIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Vertical Outline
            </Label>
            <ToggleGroup
              defaultValue={["bold"]}
              orientation="vertical"
              variant="outline"
            >
              <ToggleGroupItem aria-label="Bold" value="bold">
                <BoldIcon />
              </ToggleGroupItem>
              <ToggleGroupSeparator orientation="horizontal" />
              <ToggleGroupItem aria-label="Italic" value="italic">
                <ItalicIcon />
              </ToggleGroupItem>
              <ToggleGroupSeparator orientation="horizontal" />
              <ToggleGroupItem aria-label="Underline" value="underline">
                <UnderlineIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </Variant>

      <Variant title="Toggle Group — States">
        <div className="grid grid-cols-3 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Group disabled
            </Label>
            <ToggleGroup defaultValue={["bold"]} disabled>
              <ToggleGroupItem aria-label="Bold" value="bold">
                <BoldIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Italic" value="italic">
                <ItalicIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Underline" value="underline">
                <UnderlineIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Item disabled
            </Label>
            <ToggleGroup defaultValue={["bold"]}>
              <ToggleGroupItem aria-label="Bold" value="bold">
                <BoldIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Italic" disabled value="italic">
                <ItalicIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Underline" value="underline">
                <UnderlineIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Multiple selection
            </Label>
            <ToggleGroup defaultValue={["bold"]} multiple>
              <ToggleGroupItem aria-label="Bold" value="bold">
                <BoldIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Italic" value="italic">
                <ItalicIcon />
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Underline" value="underline">
                <UnderlineIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </Variant>

      <Variant title="Toggle Group — Labels">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Text only
            </Label>
            <ToggleGroup defaultValue={["left"]} variant="outline">
              <ToggleGroupItem value="left">Left</ToggleGroupItem>
              <ToggleGroupItem value="center">Center</ToggleGroupItem>
              <ToggleGroupItem value="right">Right</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Text + icon
            </Label>
            <ToggleGroup defaultValue={["bold"]} multiple variant="outline">
              <ToggleGroupItem value="bold">
                <BoldIcon />
                Bold
              </ToggleGroupItem>
              <ToggleGroupItem value="italic">
                <ItalicIcon />
                Italic
              </ToggleGroupItem>
              <ToggleGroupItem value="underline">
                <UnderlineIcon />
                Underline
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </Variant>

      <Variant title="With Tooltips">
        <ToggleGroup defaultValue={["bold"]} multiple>
          <Tooltip>
            <TooltipTrigger
              render={<ToggleGroupItem aria-label="Bold" value="bold" />}
            >
              <BoldIcon />
            </TooltipTrigger>
            <TooltipContent>Bold</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={<ToggleGroupItem aria-label="Italic" value="italic" />}
            >
              <ItalicIcon />
            </TooltipTrigger>
            <TooltipContent>Italic</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ToggleGroupItem aria-label="Underline" value="underline" />
              }
            >
              <UnderlineIcon />
            </TooltipTrigger>
            <TooltipContent>Underline</TooltipContent>
          </Tooltip>
        </ToggleGroup>
      </Variant>
    </>
  );
}
