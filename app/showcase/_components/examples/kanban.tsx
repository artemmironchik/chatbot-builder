"use client";

import { GripVerticalIcon } from "lucide-react";
import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Badge } from "~/ui/badge";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnHandle,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "~/ui/kanban";

type Task = { id: string; title: string };
type Board = Record<string, Task[]>;

const INITIAL_BOARD: Board = {
  Backlog: [
    { id: "t1", title: "Collect requirements" },
    { id: "t2", title: "Draft spec" },
  ],
  Done: [
    { id: "t5", title: "Review design" },
    { id: "t6", title: "Ship changelog" },
  ],
  "In Progress": [
    { id: "t3", title: "Wire DnD context" },
    { id: "t4", title: "Port to Base UI" },
  ],
};

const INITIAL_HANDLED: Board = {
  Doing: [{ id: "h3", title: "Refactor router" }],
  Done: [{ id: "h4", title: "Release notes" }],
  Todo: [
    { id: "h1", title: "Audit bundle" },
    { id: "h2", title: "Write tests" },
  ],
};

export function KanbanSection() {
  const [board, setBoard] = useState<Board>(INITIAL_BOARD);
  const [handled, setHandled] = useState<Board>(INITIAL_HANDLED);

  return (
    <>
      <Variant title="Basic board (drag card)">
        <Kanban
          getItemValue={(t) => t.id}
          onValueChange={setBoard}
          value={board}
        >
          <KanbanBoard className="overflow-x-auto pb-2">
            {Object.entries(board).map(([columnId, tasks]) => (
              <KanbanColumn
                className="flex w-60 shrink-0 flex-col gap-2 rounded-lg border border-border bg-muted/40 p-2.5"
                key={columnId}
                value={columnId}
              >
                <div className="flex items-center justify-between px-1">
                  <span className="font-medium text-sm">{columnId}</span>
                  <Badge size="count" variant="count-muted">
                    {tasks.length}
                  </Badge>
                </div>
                <div className="flex flex-col gap-1.5">
                  {tasks.map((t) => (
                    <KanbanItem
                      asHandle
                      className="rounded-md border border-border bg-popover px-3 py-2 text-sm shadow-xs"
                      key={t.id}
                      value={t.id}
                    >
                      {t.title}
                    </KanbanItem>
                  ))}
                </div>
              </KanbanColumn>
            ))}
          </KanbanBoard>
          <KanbanOverlay>
            {({ value, variant }) => {
              if (variant === "column") {
                const tasks = board[value as string] ?? [];
                return (
                  <div className="flex w-60 flex-col gap-2 rounded-lg border border-border bg-muted/40 p-2.5 shadow-lg">
                    <div className="flex items-center justify-between px-1">
                      <span className="font-medium text-sm">{value}</span>
                      <span className="text-muted-foreground text-xs">
                        {tasks.length}
                      </span>
                    </div>
                  </div>
                );
              }
              const task = Object.values(board)
                .flat()
                .find((t) => t.id === value);
              return (
                <div className="rounded-md border border-border bg-popover px-3 py-2 text-sm shadow-lg">
                  {task?.title}
                </div>
              );
            }}
          </KanbanOverlay>
        </Kanban>
      </Variant>

      <Variant title="With explicit handles">
        <Kanban
          getItemValue={(t) => t.id}
          onValueChange={setHandled}
          value={handled}
        >
          <KanbanBoard className="overflow-x-auto pb-2">
            {Object.entries(handled).map(([columnId, tasks]) => (
              <KanbanColumn
                className="flex w-60 shrink-0 flex-col gap-2 rounded-lg border border-border bg-muted/40 p-2.5"
                key={columnId}
                value={columnId}
              >
                <div className="flex items-center gap-2 px-1">
                  <KanbanColumnHandle
                    aria-label="Drag column"
                    className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
                  >
                    <GripVerticalIcon className="size-4" />
                  </KanbanColumnHandle>
                  <span className="flex-1 font-medium text-sm">{columnId}</span>
                  <Badge size="count" variant="count-muted">
                    {tasks.length}
                  </Badge>
                </div>
                <div className="flex flex-col gap-1.5">
                  {tasks.map((t) => (
                    <KanbanItem
                      className="flex items-center gap-2 rounded-md border border-border bg-popover px-2 py-2 text-sm shadow-xs"
                      key={t.id}
                      value={t.id}
                    >
                      <KanbanItemHandle
                        aria-label="Drag to reorder"
                        className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
                      >
                        <GripVerticalIcon className="size-4" />
                      </KanbanItemHandle>
                      <span className="flex-1">{t.title}</span>
                    </KanbanItem>
                  ))}
                </div>
              </KanbanColumn>
            ))}
          </KanbanBoard>
        </Kanban>
      </Variant>
    </>
  );
}
