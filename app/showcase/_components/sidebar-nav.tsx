"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { ArrowRightIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { parseAsArrayOf, parseAsString, useQueryState } from "nuqs";
import { type KeyboardEvent as ReactKeyboardEvent, useRef } from "react";
import { useDebounceValue } from "usehooks-ts";

import { Button } from "~/ui/button";
import { Checkbox } from "~/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "~/ui/input-group";
import { KbdHotkey } from "~/ui/kbd";
import { ScrollArea } from "~/ui/scroll-area";
import { ThemeToggle } from "~/ui/theme-toggle";

import { useScrollRestoration } from "~/hooks/use-scroll-restoration";

import { ROUTES } from "~/constants/routes";

import { scrollToEl } from "~/utils/scroll-to-el";
import { slugify } from "~/utils/strings";

import { SHOWCASE_ALL_SLUGS, type ShowcaseGroup } from "./structure";

function filterGroups(groups: ShowcaseGroup[], query: string): ShowcaseGroup[] {
  const q = query.trim().toLowerCase();
  if (!q) return groups;
  return groups
    .map((group) => {
      const groupMatches = group.label.toLowerCase().includes(q);
      const sections = groupMatches
        ? group.sections
        : group.sections.filter((s) => s.title.toLowerCase().includes(q));
      return { ...group, sections };
    })
    .filter((g) => g.sections.length > 0);
}

export function SidebarNav({ groups }: { groups: ShowcaseGroup[] }) {
  const [query, setQuery] = useQueryState(
    "q",
    parseAsString.withDefault("").withOptions({ clearOnDefault: true })
  );
  const [debouncedQuery] = useDebounceValue(query, 150);
  const filteredGroups = filterGroups(groups, debouncedQuery);

  const [selected, setSelected] = useQueryState(
    "show",
    parseAsArrayOf(parseAsString)
      .withDefault([])
      .withOptions({ clearOnDefault: true, shallow: true })
  );

  function toggleSection(slug: string, checked: boolean) {
    setSelected(
      checked ? [...selected, slug] : selected.filter((s) => s !== slug)
    );
  }

  function toggleGroup(group: ShowcaseGroup, checked: boolean) {
    const slugs = group.sections.map((s) => slugify(s.title));
    setSelected(
      checked
        ? [...new Set([...selected, ...slugs])]
        : selected.filter((s) => !slugs.includes(s))
    );
  }

  function selectAll() {
    setSelected(SHOWCASE_ALL_SLUGS);
  }

  function clearAll() {
    setSelected([]);
  }

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useScrollRestoration(
    "showcase-sidebar-scroll-y",
    () =>
      listRef.current?.closest<HTMLElement>(
        '[data-slot="scroll-area-viewport"]'
      ) ?? null
  );

  function handleInputKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key !== "ArrowDown") return;
    e.preventDefault();
    listRef.current
      ?.querySelector<HTMLElement>('[data-slot="checkbox"]')
      ?.focus();
  }

  function handleListKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      const slug = (document.activeElement as HTMLElement)
        ?.closest("[data-slug]")
        ?.getAttribute("data-slug");
      if (slug) {
        e.preventDefault();
        scrollToEl(slug);
      }
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const checkboxes = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(
        '[data-slot="checkbox"]'
      ) ?? []
    );
    if (!checkboxes.length) return;
    const idx = checkboxes.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "ArrowDown"
        ? (idx + 1) % checkboxes.length
        : (idx - 1 + checkboxes.length) % checkboxes.length;
    e.preventDefault();
    checkboxes[next]?.focus();
  }

  useHotkey(
    "Mod+K",
    () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    },
    { preventDefault: true }
  );

  return (
    <aside className="sticky top-0 -ml-3 hidden h-svh w-56 shrink-0 flex-col gap-3 overflow-hidden py-4 pl-3 lg:flex">
      <div className="flex items-center justify-between gap-2 pe-2">
        <Link
          className="inline-flex items-center gap-2 rounded-sm font-semibold text-foreground text-sm"
          href={ROUTES.HOME}
        >
          Home
        </Link>
        <ThemeToggle />
      </div>

      <div className="mr-2">
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Filter sections"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Filter…"
            ref={inputRef}
            type="search"
            value={query}
          />
          <InputGroupAddon align="inline-end">
            <KbdHotkey hotkey="Mod+K" />
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="mr-2 flex items-center justify-between">
        <span className="text-muted-foreground text-xs">
          {selected.length} selected
        </span>
        <div className="flex gap-1">
          <Button
            onClick={selectAll}
            size="xs"
            type="button"
            variant="secondary"
          >
            All
          </Button>
          <Button
            onClick={clearAll}
            size="xs"
            type="button"
            variant="secondary"
          >
            None
          </Button>
        </div>
      </div>

      <ScrollArea
        className="flex-1 pr-2 *:-ml-2 *:pl-2 **:data-[slot=scroll-area-scrollbar]:m-0"
        scrollFade
      >
        <div
          className="flex flex-col gap-0.5"
          onKeyDown={handleListKeyDown}
          ref={listRef}
          role="group"
        >
          {filteredGroups.map((group) => {
            const groupSlugs = group.sections.map((s) => slugify(s.title));
            const checkedCount = groupSlugs.filter((sl) =>
              selected.includes(sl)
            ).length;
            const allChecked = checkedCount === group.sections.length;
            const indeterminate = checkedCount > 0 && !allChecked;

            return (
              <div key={group.id}>
                <div
                  className="group -ml-2 flex min-h-8 cursor-pointer items-center gap-2 rounded px-2 py-0.5 hover:bg-accent"
                  data-slug={slugify(group.sections[0]?.title ?? "")}
                  onClick={() => toggleGroup(group, !allChecked)}
                  role="button"
                  tabIndex={-1}
                >
                  <Checkbox
                    checked={allChecked}
                    indeterminate={indeterminate}
                    name={`showcase-group-${group.id}`}
                    onCheckedChange={(checked) => toggleGroup(group, !!checked)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span className="truncate font-semibold text-foreground text-xs uppercase tracking-wide">
                    {group.label}
                  </span>
                  {checkedCount > 0 && (
                    <Button
                      aria-label="View section"
                      className="ml-auto opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        const firstChecked = groupSlugs.find((s) =>
                          selected.includes(s)
                        );
                        scrollToEl(firstChecked ?? groupSlugs[0] ?? "");
                      }}
                      size="xs"
                      tabIndex={-1}
                      type="button"
                      variant="ghost"
                    >
                      <ArrowRightIcon />
                    </Button>
                  )}
                </div>
                {group.sections.map(({ title }) => {
                  const slug = slugify(title);
                  const checked = selected.includes(slug);
                  return (
                    <div
                      className="group flex min-h-8 cursor-pointer items-center gap-2 rounded py-0.5 pr-2 pl-4 hover:bg-accent"
                      data-slug={slug}
                      key={slug}
                      onClick={() => toggleSection(slug, !checked)}
                      role="button"
                      tabIndex={-1}
                    >
                      <Checkbox
                        aria-label={`Toggle ${title} section`}
                        checked={checked}
                        name={`showcase-section-${slug}`}
                        onCheckedChange={(c) => toggleSection(slug, !!c)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span className="truncate text-sm">{title}</span>
                      {checked && (
                        <Button
                          aria-label={`View ${title}`}
                          className="ml-auto opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            scrollToEl(slug);
                          }}
                          size="xs"
                          tabIndex={-1}
                          type="button"
                          variant="ghost"
                        >
                          <ArrowRightIcon />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </aside>
  );
}
