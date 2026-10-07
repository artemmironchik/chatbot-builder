"use client";

import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";

import {
  TASK_LABELS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "~/app/showcase/_components/data-table/data";

import { FormRoot } from "~/components/fields/field-root";
import { NumberField } from "~/components/fields/number-field";
import { SelectField } from "~/components/fields/select-field";
import { TextareaField } from "~/components/fields/textarea-field";
import type { FieldOption } from "~/components/fields/types";

interface TaskFormProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  formId: string;
  onSubmit: (data: T) => void;
}

const labelOptions: FieldOption[] = TASK_LABELS.map((v) => ({
  label: v,
  value: v,
}));
const statusOptions: FieldOption[] = TASK_STATUSES.map((v) => ({
  label: v,
  value: v,
}));
const priorityOptions: FieldOption[] = TASK_PRIORITIES.map((v) => ({
  label: v,
  value: v,
}));

export function TaskForm<T extends FieldValues>({
  form,
  formId,
  onSubmit,
}: TaskFormProps<T>) {
  return (
    <FormRoot
      className="flex flex-col gap-4"
      form={form}
      id={formId}
      onSubmit={onSubmit}
    >
      <TextareaField
        className="resize-none"
        control={form.control}
        label="Title"
        name={"title" as FieldPath<T>}
        placeholder="Do a kickflip"
      />
      <SelectField
        classNames={{ trigger: "capitalize" }}
        control={form.control}
        label="Label"
        name={"label" as FieldPath<T>}
        options={labelOptions}
        placeholder="Select a label"
      />
      <SelectField
        classNames={{ trigger: "capitalize" }}
        control={form.control}
        label="Status"
        name={"status" as FieldPath<T>}
        options={statusOptions}
        placeholder="Select a status"
      />
      <SelectField
        classNames={{ trigger: "capitalize" }}
        control={form.control}
        label="Priority"
        name={"priority" as FieldPath<T>}
        options={priorityOptions}
        placeholder="Select a priority"
      />
      <NumberField
        control={form.control}
        label="Estimated Hours"
        min={0}
        name={"estimatedHours" as FieldPath<T>}
        step={0.5}
      />
    </FormRoot>
  );
}
