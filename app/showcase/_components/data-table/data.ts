import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BookIcon,
  BugIcon,
  CheckCircle2Icon,
  CircleCheckIcon,
  CircleHelpIcon,
  CircleIcon,
  CircleXIcon,
  type LucideIcon,
  TimerIcon,
} from "lucide-react";

export const TASK_STATUSES = [
  "todo",
  "in-progress",
  "done",
  "canceled",
] as const;
export const TASK_PRIORITIES = ["low", "medium", "high"] as const;
export const TASK_LABELS = [
  "bug",
  "feature",
  "enhancement",
  "documentation",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export type TaskLabel = (typeof TASK_LABELS)[number];

export interface Task {
  archived: boolean;
  code: string;
  createdAt: Date;
  estimatedHours: number;
  id: string;
  label: TaskLabel;
  priority: TaskPriority;
  status: TaskStatus;
  title: string;
  updatedAt: Date;
}

export function getStatusIcon(status: TaskStatus): LucideIcon {
  const map: Record<TaskStatus, LucideIcon> = {
    canceled: CircleXIcon,
    done: CheckCircle2Icon,
    "in-progress": TimerIcon,
    todo: CircleHelpIcon,
  };
  return map[status];
}

export function getPriorityIcon(priority: TaskPriority): LucideIcon {
  const map: Record<TaskPriority, LucideIcon> = {
    high: ArrowUpIcon,
    low: ArrowDownIcon,
    medium: ArrowRightIcon,
  };
  return map[priority];
}

export function getLabelIcon(label: TaskLabel): LucideIcon {
  const map: Record<TaskLabel, LucideIcon> = {
    bug: BugIcon,
    documentation: BookIcon,
    enhancement: CircleCheckIcon,
    feature: CircleIcon,
  };
  return map[label];
}

const TITLES = [
  "Port sortable from Radix to Base UI",
  "Audit accessibility of form controls",
  "Design data-grid paste dialog",
  "Write migration notes for data-table",
  "Fix dropdown menu focus trap on Safari",
  "Add virtualization to combobox",
  "Investigate layout shift on /showcase",
  "Unify toast positions across app",
  "Command palette keyboard shortcuts",
  "Rewrite README with Next.js 16 bits",
  "Ship datepicker range selection",
  "Instrument showcase lazy-load metric",
  "Resolve tooltip portal z-index bug",
  "Document Field + Fieldset composition",
  "Stress test kanban with 500 cards",
  "Add RTL support to data-grid",
  "Audit empty-state variants",
  "Wire Ctrl+Z undo in data-grid",
  "Publish v1 changelog",
  "Repro flicker in accordion content",
  "Reduce bundle for showcase route",
  "Port context-menu from diceui",
  "Triage reported issues in repo",
  "Prepare demo for stakeholder review",
  "Optimize dropdown-menu first paint",
  "Rebuild stepper with headless primitives",
  "Add sticky column pinning shadow",
  "Convert remaining class components",
  "Measure interaction-to-next-paint",
  "Harden date-picker timezone edge cases",
  "Wire up cmdk fuzzy search ranking",
  "Replace deprecated Radix APIs",
  "Triage reported spotlight regressions",
  "Finalize token naming convention",
  "Refactor sidebar collapse animation",
  "Ship printable invoice template",
  "Automate changelog generation",
  "Backfill tests for toast manager",
  "Reduce Turbopack cold start time",
  "Tune scroll-area overflow guards",
  "Refresh landing hero typography",
  "Add locale switcher menu",
  "Port mention to Base UI",
  "Improve slider keyboard step size",
  "Cache route announcements by locale",
  "Reproduce focus loss on popup close",
  "Document PPR escape hatches",
  "Write playbook for incident response",
];

const BASE_DATE = new Date("2026-01-01").getTime();
const DAY = 24 * 60 * 60 * 1000;

export function makeInitialTasks(): Task[] {
  return TITLES.map((title, i) => {
    const status = TASK_STATUSES[i % TASK_STATUSES.length]!;
    const priority = TASK_PRIORITIES[i % TASK_PRIORITIES.length]!;
    const label = TASK_LABELS[i % TASK_LABELS.length]!;
    const code = `TASK-${String(1000 + i).padStart(4, "0")}`;
    const estimatedHours = ((i * 7) % 24) + 1;
    const createdAt = new Date(BASE_DATE + i * DAY);
    return {
      archived: false,
      code,
      createdAt,
      estimatedHours,
      id: `task-${i.toString().padStart(3, "0")}`,
      label,
      priority,
      status,
      title,
      updatedAt: createdAt,
    };
  });
}

export function computeStatusCounts(data: Task[]): Record<TaskStatus, number> {
  const out: Record<TaskStatus, number> = {
    canceled: 0,
    done: 0,
    "in-progress": 0,
    todo: 0,
  };
  for (const t of data) out[t.status] += 1;
  return out;
}

export function computePriorityCounts(
  data: Task[]
): Record<TaskPriority, number> {
  const out: Record<TaskPriority, number> = { high: 0, low: 0, medium: 0 };
  for (const t of data) out[t.priority] += 1;
  return out;
}

export function computeEstimatedHoursRange(data: Task[]): {
  max: number;
  min: number;
} {
  if (data.length === 0) return { max: 24, min: 0 };
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const t of data) {
    if (t.estimatedHours < min) min = t.estimatedHours;
    if (t.estimatedHours > max) max = t.estimatedHours;
  }
  return { max, min };
}
