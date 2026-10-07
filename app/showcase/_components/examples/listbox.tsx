"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
} from "~/ui/listbox";

const TRICKS = [
  { description: "Flip the board 360° along its long axis", label: "Kickflip" },
  {
    description:
      "Flip the board 360° along its long axis in the opposite direction of a kickflip",
    label: "Heelflip",
  },
  {
    description: "A 540° inverted aerial with a 360° board rotation",
    label: "360 Varial McTwist",
  },
  {
    description: "Legendary 900° aerial rotation pioneered by Tony Hawk",
    label: "The 900",
  },
];

const GRID_TRICKS = [
  { description: "Flip the board 360° along its long axis", label: "Kickflip" },
  {
    description:
      "Flip the board 360° along its long axis in the opposite direction of a kickflip",
    label: "Heelflip",
  },
  {
    description:
      "Flip the board 360° along its long axis in the opposite direction of a kickflip",
    label: "Tre Flip",
  },
  {
    description: "Flip the board 540° along its long axis",
    label: "FS 540",
  },
  {
    description: "A 540° inverted aerial with a 360° board rotation",
    label: "360 Varial McTwist",
  },
  {
    description: "Legendary 900° aerial rotation pioneered by Tony Hawk",
    label: "The 900",
  },
];

const HORIZONTAL_TRICKS = [
  { description: "Flip the board 360° along its long axis", label: "Kickflip" },
  {
    description:
      "Flip the board 360° along its long axis in the opposite direction of a kickflip",
    label: "Heelflip",
  },
  {
    description: "Legendary 900° aerial rotation pioneered by Tony Hawk",
    label: "The 900",
  },
];

const GROUPED_TRICKS = {
  advanced: [
    {
      description: "A 540° inverted aerial with a board rotation",
      label: "Varial McTwist",
    },
    {
      description: "Legendary 900° aerial rotation pioneered by Tony Hawk",
      label: "The 900",
    },
  ],
  basic: [
    {
      description: "Flip the board 360° along its long axis",
      label: "Kickflip",
    },
    {
      description:
        "Flip the board 360° along its long axis in the opposite direction",
      label: "Heelflip",
    },
  ],
};

export function ListboxSection() {
  const [selectedTricks, setSelectedTricks] = useState<string[]>([]);

  return (
    <>
      <Variant title="Default">
        <Listbox>
          {TRICKS.map((trick) => (
            <ListboxItem key={trick.label} value={trick.label}>
              <div className="flex flex-col items-start">
                <span className="font-medium">{trick.label}</span>
                <span className="text-muted-foreground text-sm">
                  {trick.description}
                </span>
              </div>
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </Listbox>
      </Variant>

      <Variant title="Horizontal orientation">
        <Listbox
          className="flex w-full flex-row gap-4"
          orientation="horizontal"
        >
          {HORIZONTAL_TRICKS.map((trick) => (
            <ListboxItem key={trick.label} value={trick.label}>
              <div className="flex flex-col">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{trick.label}</span>
                  <ListboxItemIndicator />
                </div>
                <span className="line-clamp-2 text-muted-foreground text-sm">
                  {trick.description}
                </span>
              </div>
            </ListboxItem>
          ))}
        </Listbox>
      </Variant>

      <Variant title="Grid (mixed orientation)">
        <Listbox
          className="grid w-full gap-2 sm:grid-cols-3"
          orientation="mixed"
        >
          {GRID_TRICKS.map((trick) => (
            <ListboxItem
              className="items-start"
              key={trick.label}
              value={trick.label}
            >
              <div className="flex min-w-0 flex-1 flex-col items-start gap-px">
                <div className="w-full truncate font-medium">{trick.label}</div>
                <span className="line-clamp-2 text-muted-foreground text-sm">
                  {trick.description}
                </span>
              </div>
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </Listbox>
      </Variant>

      <Variant title="Groups + multi-select">
        <Listbox
          multiple
          onValueChange={setSelectedTricks}
          value={selectedTricks}
        >
          <ListboxGroup>
            <ListboxGroupLabel>Basic Tricks</ListboxGroupLabel>
            {GROUPED_TRICKS.basic.map((trick) => (
              <ListboxItem key={trick.label} value={trick.label}>
                <div className="flex flex-col items-start">
                  <span>{trick.label}</span>
                  <span className="text-muted-foreground text-xs">
                    {trick.description}
                  </span>
                </div>
                <ListboxItemIndicator />
              </ListboxItem>
            ))}
          </ListboxGroup>
          <ListboxGroup>
            <ListboxGroupLabel>Advanced Tricks</ListboxGroupLabel>
            {GROUPED_TRICKS.advanced.map((trick) => (
              <ListboxItem key={trick.label} value={trick.label}>
                <div className="flex flex-col items-start">
                  <span>{trick.label}</span>
                  <span className="text-muted-foreground text-xs">
                    {trick.description}
                  </span>
                </div>
                <ListboxItemIndicator />
              </ListboxItem>
            ))}
          </ListboxGroup>
        </Listbox>
      </Variant>
    </>
  );
}
