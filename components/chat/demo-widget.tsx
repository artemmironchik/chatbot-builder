"use client";

import { MessageCircleIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "~/ui/button";

import { cn } from "~/lib/cn";

export function DemoWidget({ botId }: { botId: string }) {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);

  function toggle() {
    setOpened(true);
    setOpen(!open);
  }

  return (
    <aside
      aria-label="Try Askumo"
      className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6"
    >
      <div
        aria-hidden={!open}
        className={cn(
          "h-[min(560px,calc(100dvh-112px))] w-[min(380px,calc(100vw-32px))] overflow-hidden rounded-2xl border bg-background shadow-2xl transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-3 opacity-0"
        )}
        id="askumo-demo-widget"
        inert={!open}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            launcher.current?.focus();
          }
        }}
      >
        {opened ? (
          <iframe
            allow="microphone"
            className="h-full w-full border-0"
            src={`/widget/${botId}?demo=1`}
            title="Askumo live demo"
          />
        ) : null}
      </div>
      <Button
        aria-controls="askumo-demo-widget"
        aria-expanded={open}
        aria-label={open ? "Close assistant" : "Open Askumo live demo"}
        className="rounded-full px-5 shadow-lg"
        onClick={toggle}
        ref={launcher}
        size="lg"
      >
        {open ? <XIcon /> : <MessageCircleIcon />}
        {open ? "Close" : "Try Askumo"}
      </Button>
    </aside>
  );
}
