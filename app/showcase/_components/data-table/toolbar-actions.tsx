"use client";

import { CreateTaskSheet } from "~/app/showcase/_components/data-table/create-sheet";
import type { CreateTaskSchema } from "~/app/showcase/_components/data-table/validations";

interface TasksToolbarActionsProps {
  onCreate: (input: CreateTaskSchema) => void;
}

export function TasksToolbarActions({ onCreate }: TasksToolbarActionsProps) {
  return (
    <div className="flex items-center gap-2">
      <CreateTaskSheet onCreate={onCreate} />
    </div>
  );
}
