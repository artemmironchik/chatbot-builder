"use client";

import { CopyIcon, Trash2Icon, XIcon } from "lucide-react";
import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  ActionBar,
  ActionBarClose,
  ActionBarGroup,
  ActionBarItem,
  ActionBarSelection,
  ActionBarSeparator,
} from "~/ui/action-bar";
import { Button } from "~/ui/button";
import { Checkbox } from "~/ui/checkbox";
import { Label } from "~/ui/label";

import { cn } from "~/lib/cn";

interface Task {
  id: string;
  name: string;
}

function TaskListDemo() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: crypto.randomUUID(), name: "Weekly Status Report" },
    { id: crypto.randomUUID(), name: "Client Invoice Review" },
    { id: crypto.randomUUID(), name: "Product Roadmap" },
    { id: crypto.randomUUID(), name: "Team Standup Notes" },
  ]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const open = selectedIds.size > 0;

  function onOpenChange(next: boolean) {
    if (!next) setSelectedIds(new Set());
  }

  function onItemSelect(id: string, checked: boolean) {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  }

  function onDuplicate() {
    const copies = tasks
      .filter((t) => selectedIds.has(t.id))
      .map((t) => ({ id: crypto.randomUUID(), name: `${t.name} (copy)` }));
    setTasks([...tasks, ...copies]);
    setSelectedIds(new Set());
  }

  function onDelete() {
    setTasks(tasks.filter((t) => !selectedIds.has(t.id)));
    setSelectedIds(new Set());
  }

  return (
    <div className="flex w-full flex-col gap-2.5">
      <p className="font-semibold text-sm">Tasks</p>
      <div className="flex max-h-56 flex-col gap-1.5 overflow-y-auto">
        {tasks.map((task) => (
          <Label
            className={cn(
              "flex cursor-pointer items-center gap-2.5 rounded-md border bg-card/70 px-3 py-2 transition-colors hover:bg-accent/70",
              selectedIds.has(task.id) && "bg-accent/70"
            )}
            key={task.id}
          >
            <Checkbox
              checked={selectedIds.has(task.id)}
              onCheckedChange={(c) => onItemSelect(task.id, c === true)}
            />
            <span className="truncate text-sm">{task.name}</span>
          </Label>
        ))}
      </div>
      <ActionBar onOpenChange={onOpenChange} open={open}>
        <ActionBarSelection>
          {selectedIds.size} selected
          <ActionBarSeparator />
          <ActionBarClose>
            <XIcon />
          </ActionBarClose>
        </ActionBarSelection>
        <ActionBarSeparator />
        <ActionBarGroup>
          <ActionBarItem onSelect={onDuplicate}>
            <CopyIcon />
            Duplicate
          </ActionBarItem>
          <ActionBarItem onSelect={onDelete} variant="destructive">
            <Trash2Icon />
            Delete
          </ActionBarItem>
        </ActionBarGroup>
      </ActionBar>
    </div>
  );
}

function VerticalDemo() {
  const [selected, setSelected] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Button
        onClick={() => setSelected((p) => !p)}
        size="sm"
        variant="outline"
      >
        {selected ? "Deselect item" : "Select item"}
      </Button>
      <ActionBar
        onOpenChange={(o) => !o && setSelected(false)}
        open={selected}
        orientation="vertical"
        side="top"
      >
        <ActionBarSelection>1 selected</ActionBarSelection>
        <ActionBarSeparator />
        <ActionBarGroup>
          <ActionBarItem>
            <CopyIcon />
            Copy
          </ActionBarItem>
          <ActionBarItem variant="destructive">
            <Trash2Icon />
            Delete
          </ActionBarItem>
        </ActionBarGroup>
      </ActionBar>
    </div>
  );
}

export function ActionBarSection() {
  return (
    <>
      <Variant title="Default (select tasks)">
        <TaskListDemo />
      </Variant>
      <Variant title="Vertical">
        <VerticalDemo />
      </Variant>
    </>
  );
}
