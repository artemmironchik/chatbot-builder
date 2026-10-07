"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Masonry, MasonryItem } from "~/ui/masonry";
import { Skeleton } from "~/ui/skeleton";

const items = [
  {
    description: "The 900 is a trick where you spin 900 degrees in the air.",
    id: "1",
    title: "The 900",
  },
  {
    description:
      "The Indy Backflip is a trick where you backflip in the air while grabbing the board with your back hand.",
    id: "2",
    title: "Indy Backflip",
  },
  {
    description:
      "The Pizza Guy is a trick where you flip the board like a pizza.",
    id: "3",
    title: "Pizza Guy",
  },
  {
    description:
      "The Rocket Air is a trick where you grab the nose of your board and point it straight up to the sky.",
    id: "4",
    title: "Rocket Air",
  },
  {
    description:
      "The Kickflip Backflip is a trick where you perform a kickflip while doing a backflip simultaneously.",
    id: "5",
    title: "Kickflip Backflip",
  },
  {
    description:
      "The FS 540 is a trick where you spin frontside 540 degrees in the air.",
    id: "6",
    title: "FS 540",
  },
];

const aspectItems = [
  { aspectRatio: "1/1", id: "1", number: 1 },
  { aspectRatio: "4/3", id: "2", number: 2 },
  { aspectRatio: "3/4", id: "3", number: 3 },
  { aspectRatio: "3/2", id: "4", number: 4 },
  { aspectRatio: "1/1", id: "5", number: 5 },
  { aspectRatio: "1/1", id: "6", number: 6 },
];

export function MasonrySection() {
  return (
    <>
      <Variant title="Default (3 columns)">
        <Masonry
          columnCount={3}
          fallback={<Skeleton className="h-72 w-full" />}
          gap={12}
        >
          {items.map((item) => (
            <MasonryItem
              className="flex flex-col gap-1 rounded-md border bg-card p-4 text-card-foreground shadow-xs"
              key={item.id}
            >
              <div className="font-medium text-sm leading-tight">
                {item.title}
              </div>
              <span className="text-muted-foreground text-sm">
                {item.description}
              </span>
            </MasonryItem>
          ))}
        </Masonry>
      </Variant>

      <Variant title="Linear (aspect ratios)">
        <Masonry
          columnWidth={140}
          fallback={<Skeleton className="h-72 w-full" />}
          gap={10}
          linear
        >
          {aspectItems.map((item) => (
            <MasonryItem
              className="flex items-center justify-center rounded-lg border bg-card text-card-foreground shadow-xs"
              key={item.id}
              style={{ aspectRatio: item.aspectRatio }}
            >
              <span className="font-medium text-2xl">{item.number}</span>
            </MasonryItem>
          ))}
        </Masonry>
      </Variant>
    </>
  );
}
