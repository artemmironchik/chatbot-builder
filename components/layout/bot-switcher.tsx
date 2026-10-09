"use client";

import {
  BotIcon,
  CheckIcon,
  ChevronsUpDownIcon,
  SearchIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CreateBotDialog } from "~/components/dashboard/create-bot-dialog";
import type { WorkspaceBot } from "~/components/layout/onboarding-steps";

import { Button } from "~/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "~/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";

import { cn } from "~/lib/cn";

export function BotSwitcher({
  bot,
  bots,
  botLimit,
  pathname,
  onNavigate,
}: {
  bot: WorkspaceBot | null;
  bots: WorkspaceBot[];
  botLimit: number;
  pathname: string;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const matches = bots.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const section =
    bot && pathname.startsWith(`/dashboard/${bot.id}`)
      ? pathname.slice(`/dashboard/${bot.id}`.length)
      : "";

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={
          <Button
            aria-label="Switch chatbot"
            className="h-auto min-h-16 w-full justify-start gap-3 px-3 py-3 has-[>svg:last-child:not(:only-child)]:pr-3 sm:h-auto"
            variant="outline"
          />
        }
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <BotIcon aria-hidden="true" className="size-4" />
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block text-muted-foreground text-xs">Chatbot</span>
          <span className="block truncate font-medium">
            {bot?.name ?? "Select a chatbot"}
          </span>
        </span>
        <ChevronsUpDownIcon
          aria-hidden="true"
          className="size-4 text-muted-foreground"
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-72 max-w-[calc(100vw-2rem)]"
        contentClassName="flex flex-col gap-2"
      >
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Find a chatbot"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Find a chatbot…"
            value={search}
          />
        </InputGroup>
        <nav
          aria-label="Choose chatbot"
          className="flex max-h-64 flex-col gap-1 overflow-y-auto"
        >
          {matches.map((item) => (
            <Link
              aria-current={item.id === bot?.id ? "true" : undefined}
              className={cn(
                // Layout & Size
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
                // Hover state
                "hover:bg-muted focus-visible:bg-muted",
                // Selected state
                item.id === bot?.id && "font-medium text-primary"
              )}
              href={`/dashboard/${item.id}${section}`}
              key={item.id}
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
            >
              <BotIcon aria-hidden="true" className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{item.name}</span>
              {item.id === bot?.id ? (
                <CheckIcon aria-hidden="true" className="size-4" />
              ) : null}
            </Link>
          ))}
          {matches.length ? null : (
            <p className="px-3 py-4 text-muted-foreground text-sm">
              {bots.length
                ? "No chatbots found."
                : "Create your first chatbot."}
            </p>
          )}
        </nav>
        <div className="mt-1 border-t pt-3">
          <CreateBotDialog
            atLimit={bots.length >= botLimit}
            canUpgrade={botLimit < 3}
            className="w-full"
            onCreated={() => {
              setOpen(false);
              onNavigate?.();
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
