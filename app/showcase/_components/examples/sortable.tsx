"use client";

import { GripVerticalIcon } from "lucide-react";
import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Sortable,
  SortableContent,
  SortableItem,
  SortableItemHandle,
  SortableOverlay,
} from "~/ui/sortable";

const INITIAL_TASKS = [
  { id: "1", title: "Design review" },
  { id: "2", title: "Ship release notes" },
  { id: "3", title: "Update changelog" },
  { id: "4", title: "Post on changelog" },
];

const INITIAL_TAGS = ["design", "engineering", "product", "ops"];

const INITIAL_TRICKS = [
  { difficulty: "Expert", id: "1", name: "The 900", points: 9000 },
  { difficulty: "Hard", id: "2", name: "Indy Backflip", points: 7500 },
  { difficulty: "Medium", id: "3", name: "Pizza Guy", points: 4500 },
  { difficulty: "Easy", id: "4", name: "Rocket Air", points: 2000 },
];

const INITIAL_GRID = [
  { id: "a", label: "Red" },
  { id: "b", label: "Orange" },
  { id: "c", label: "Yellow" },
  { id: "d", label: "Green" },
  { id: "e", label: "Blue" },
  { id: "f", label: "Violet" },
];

type Row = { id: string; title: string; pinned?: boolean };

const INITIAL_ROWS: Row[] = [
  { id: "1", title: "Onboarding" },
  { id: "2", pinned: true, title: "Profile settings (pinned)" },
  { id: "3", title: "Notifications" },
  { id: "4", title: "Billing" },
];

export function SortableSection() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [tags, setTags] = useState(INITIAL_TAGS);
  const [withHandle, setWithHandle] = useState(INITIAL_TASKS);
  const [tricks, setTricks] = useState(INITIAL_TRICKS);
  const [grid, setGrid] = useState(INITIAL_GRID);
  const [rows, setRows] = useState(INITIAL_ROWS);

  return (
    <>
      <Variant title="Vertical (drag row)">
        <Sortable
          getItemValue={(t) => t.id}
          onValueChange={setTasks}
          value={tasks}
        >
          <SortableContent className="flex flex-col gap-1.5">
            {tasks.map((t) => (
              <SortableItem
                asHandle
                className="flex items-center gap-2 rounded-md border border-border bg-popover px-3 py-2 text-sm shadow-xs"
                key={t.id}
                value={t.id}
              >
                {t.title}
              </SortableItem>
            ))}
          </SortableContent>
          <SortableOverlay>
            {({ value }) => {
              const task = tasks.find((t) => t.id === value);
              return (
                <div className="flex items-center gap-2 rounded-md border border-border bg-popover px-3 py-2 text-sm shadow-lg">
                  {task?.title}
                </div>
              );
            }}
          </SortableOverlay>
        </Sortable>
      </Variant>

      <Variant title="Horizontal (chips)">
        <Sortable onValueChange={setTags} orientation="horizontal" value={tags}>
          <SortableContent className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <SortableItem
                asHandle
                className="rounded-full border border-border bg-popover px-3 py-1 text-sm shadow-xs"
                key={t}
                value={t}
              >
                {t}
              </SortableItem>
            ))}
          </SortableContent>
        </Sortable>
      </Variant>

      <Variant title="With explicit handle">
        <Sortable
          getItemValue={(t) => t.id}
          onValueChange={setWithHandle}
          value={withHandle}
        >
          <SortableContent className="flex flex-col gap-1.5">
            {withHandle.map((t) => (
              <SortableItem
                className="flex items-center gap-2 rounded-md border border-border bg-popover px-2 py-2 text-sm shadow-xs"
                key={t.id}
                value={t.id}
              >
                <SortableItemHandle
                  aria-label="Drag to reorder"
                  render={(preps) => (
                    <Button {...preps} size="xs" variant="ghost" />
                  )}
                >
                  <GripVerticalIcon />
                </SortableItemHandle>
                <span className="flex-1">{t.title}</span>
              </SortableItem>
            ))}
          </SortableContent>
        </Sortable>
      </Variant>

      <Variant title="Table rows">
        <div className="overflow-hidden rounded-md border border-border">
          <Sortable
            getItemValue={(t) => t.id}
            onValueChange={setTricks}
            value={tricks}
          >
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-muted-foreground text-xs uppercase">
                <tr>
                  <th className="w-8" />
                  <th className="px-3 py-2 text-left font-medium">Trick</th>
                  <th className="px-3 py-2 text-left font-medium">
                    Difficulty
                  </th>
                  <th className="px-3 py-2 text-right font-medium">Points</th>
                </tr>
              </thead>
              <SortableContent render={<tbody />}>
                {tricks.map((t) => (
                  <SortableItem key={t.id} render={<tr />} value={t.id}>
                    <td className="px-2 py-2 align-middle">
                      <SortableItemHandle
                        aria-label="Drag to reorder"
                        render={(preps) => (
                          <Button {...preps} size="xs" variant="ghost" />
                        )}
                      >
                        <GripVerticalIcon />
                      </SortableItemHandle>
                    </td>
                    <td className="px-3 py-2">{t.name}</td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {t.difficulty}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {t.points}
                    </td>
                  </SortableItem>
                ))}
              </SortableContent>
            </table>
          </Sortable>
        </div>
      </Variant>

      <Variant title="Grid (mixed orientation)">
        <Sortable
          getItemValue={(i) => i.id}
          onValueChange={setGrid}
          orientation="mixed"
          value={grid}
        >
          <SortableContent className="grid grid-cols-3 gap-2">
            {grid.map((i) => (
              <SortableItem
                asHandle
                className="flex h-16 items-center justify-center rounded-md border border-border bg-popover text-sm shadow-xs"
                key={i.id}
                value={i.id}
              >
                {i.label}
              </SortableItem>
            ))}
          </SortableContent>
        </Sortable>
      </Variant>

      <Variant title="With disabled item">
        <Sortable
          getItemValue={(r) => r.id}
          onValueChange={setRows}
          value={rows}
        >
          <SortableContent className="flex flex-col gap-1.5">
            {rows.map((r) => (
              <SortableItem
                className="flex items-center gap-2 rounded-md border border-border bg-popover px-2 py-2 text-sm shadow-xs"
                disabled={r.pinned}
                key={r.id}
                value={r.id}
              >
                <SortableItemHandle
                  aria-label="Drag to reorder"
                  className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
                  disabled={r.pinned}
                >
                  <GripVerticalIcon className="size-4" />
                </SortableItemHandle>
                <span className="flex-1">{r.title}</span>
              </SortableItem>
            ))}
          </SortableContent>
        </Sortable>
      </Variant>
    </>
  );
}
