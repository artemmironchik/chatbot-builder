"use client";

import { ArrowRightIcon, BotIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "~/ui/input-group";

import type { BotRow } from "~/types/database";

export function BotList({
  bots,
}: {
  bots: Pick<
    BotRow,
    "id" | "name" | "description" | "is_public" | "created_at"
  >[];
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const matches = bots.filter((bot) =>
    `${bot.name} ${bot.description}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );
  const lastPage = Math.max(0, Math.ceil(matches.length / 6) - 1);
  const currentPage = Math.min(page, lastPage);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading font-semibold text-xl">
          Chatbots{" "}
          <span className="text-muted-foreground">({bots.length})</span>
        </h2>
        <InputGroup className="w-full sm:max-w-72">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Search chatbots"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            placeholder="Search chatbots…"
            value={search}
          />
        </InputGroup>
      </div>
      <Card className="gap-0 overflow-hidden p-0">
        <ul className="divide-y">
          {matches.slice(currentPage * 6, currentPage * 6 + 6).map((bot) => (
            <li className="flex items-center gap-3 p-4" key={bot.id}>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BotIcon className="size-4" />
              </span>
              <Link className="min-w-0 flex-1" href={`/dashboard/${bot.id}`}>
                <p className="truncate font-medium text-sm">{bot.name}</p>
                <p className="truncate text-muted-foreground text-xs">
                  {bot.description || `Created ${bot.created_at.slice(0, 10)}`}
                </p>
              </Link>
              <span className="rounded-full bg-muted px-2 py-1 text-muted-foreground text-xs">
                {bot.is_public ? "Published" : "Draft"}
              </span>
              <Button
                aria-label={`Open ${bot.name}`}
                render={<Link href={`/dashboard/${bot.id}`} />}
                size="sm"
                variant="ghost"
              >
                <ArrowRightIcon />
              </Button>
            </li>
          ))}
        </ul>
        {matches.length ? null : (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <p className="text-muted-foreground text-sm">
              {bots.length
                ? "No chatbots match your search."
                : "Create your first chatbot to get started."}
            </p>
            {search ? (
              <Button onClick={() => setSearch("")} size="sm" variant="outline">
                Clear search
              </Button>
            ) : null}
          </div>
        )}
      </Card>
      {lastPage > 0 ? (
        <div className="flex items-center justify-end gap-3">
          <p className="text-muted-foreground text-xs">
            Page {currentPage + 1} of {lastPage + 1}
          </p>
          <Button
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
            size="sm"
            variant="outline"
          >
            Previous
          </Button>
          <Button
            disabled={currentPage === lastPage}
            onClick={() => setPage(currentPage + 1)}
            size="sm"
            variant="outline"
          >
            Next
          </Button>
        </div>
      ) : null}
    </section>
  );
}
