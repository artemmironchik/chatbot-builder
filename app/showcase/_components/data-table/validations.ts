import { z } from "zod";

import {
  TASK_LABELS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "~/app/showcase/_components/data-table/data";

export const createTaskSchema = z.object({
  estimatedHours: z.number().min(0, "Must be non-negative"),
  label: z.enum(TASK_LABELS),
  priority: z.enum(TASK_PRIORITIES),
  status: z.enum(TASK_STATUSES),
  title: z.string().min(1, "Title is required"),
});

export const updateTaskSchema = z.object({
  estimatedHours: z.number().min(0).optional(),
  label: z.enum(TASK_LABELS).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  title: z.string().min(1).optional(),
});

export type CreateTaskSchema = z.infer<typeof createTaskSchema>;
export type UpdateTaskSchema = z.infer<typeof updateTaskSchema>;
