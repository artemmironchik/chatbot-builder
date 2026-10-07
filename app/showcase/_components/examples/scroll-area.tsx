"use client";

import { Variant } from "~/app/showcase/_components/section";

import { ScrollArea } from "~/ui/scroll-area";

export function ScrollAreaSection() {
  return (
    <>
      <Variant title="Vertical">
        <ScrollArea className="h-64 rounded-lg border">
          <div className="px-4 py-2">
            <h4 className="mb-2 font-medium text-sm">Tags</h4>
            <div className="flex flex-col gap-1">
              {Array.from({ length: 50 }, (_, i) => (
                <div className="text-sm" key={i}>
                  v1.0.0-alpha.{i}
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>
      </Variant>
      <Variant title="Scroll Fade">
        <ScrollArea className="h-64 rounded-lg border" scrollFade>
          <div className="px-4 py-2">
            <h4 className="mb-2 font-medium text-sm">Tags</h4>
            <div className="flex flex-col gap-1">
              {Array.from({ length: 50 }, (_, i) => (
                <div className="text-sm" key={i}>
                  v1.0.0-alpha.{i}
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>
      </Variant>
      <Variant title="Horizontal">
        <ScrollArea className="max-w-96 rounded-lg border">
          <div className="flex w-max gap-4 p-4">
            {Array.from({ length: 20 }, (_, i) => (
              <div
                className="flex h-20 w-32 shrink-0 items-center justify-center rounded-md bg-muted"
                key={i}
              >
                <span className="font-medium text-sm">Item {i + 1}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Variant>
      <Variant title="Scrollbar Gutter">
        <ScrollArea className="max-w-96 rounded-lg border" scrollbarGutter>
          <div className="flex w-max gap-4 p-4">
            {Array.from({ length: 20 }, (_, i) => (
              <div
                className="flex h-20 w-32 shrink-0 items-center justify-center rounded-md bg-muted"
                key={i}
              >
                <span className="font-medium text-sm">Item {i + 1}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Variant>
      <Variant title="Both Directions">
        <ScrollArea className="h-80 max-w-80 rounded-lg border">
          <p className="min-w-100 p-4">
            Just as suddenly as it had begun, the sensation stopped, leaving
            Alice feeling slightly disoriented. She looked around and realized
            that the room hadn&apos;t changed at all — it was she who had grown
            smaller, shrinking down to a fraction of her previous size. Alice
            felt herself growing larger and larger, filling up the entire room
            until she feared she might burst. The sensation was both thrilling
            and terrifying, as if she were expanding beyond the confines of her
            own body. She wondered if this was what it felt like to be a
            balloon, swelling with air until it could hold no more. Alice peered
            into the mirror, her reflection staring back at her with an air of
            mischief. She wondered what it would be like to step through the
            glass and into the world beyond, where everything seemed to be
            topsy-turvy and nothing was quite as it seemed. It&apos;s no use
            going back to yesterday, because I was a different person then,
            reflected Alice.
          </p>
        </ScrollArea>
      </Variant>
    </>
  );
}
