"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type ComponentPropsWithRef, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";

import type { Task } from "~/app/showcase/_components/data-table/data";
import { TaskForm } from "~/app/showcase/_components/data-table/task-form";
import {
  type UpdateTaskSchema,
  updateTaskSchema,
} from "~/app/showcase/_components/data-table/validations";

import { Button } from "~/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetTitle,
} from "~/ui/sheet";
import { Spinner } from "~/ui/spinner";
import { toast } from "~/ui/toast-helpers";

interface UpdateTaskSheetProps
  extends Omit<ComponentPropsWithRef<typeof Sheet>, "onOpenChange"> {
  onOpenChange?: (open: boolean) => void;
  onUpdate: (id: string, patch: UpdateTaskSchema) => void;
  task: Task | null;
}

export function UpdateTaskSheet({
  task,
  onUpdate,
  ...props
}: UpdateTaskSheetProps) {
  // React Compiler carve-out: react-hook-form mutates form state internally;
  // memoization mis-caches reads. See `react-compiler-carveout` skill.
  "use no memo";

  const [isPending, startTransition] = useTransition();

  const form = useForm<UpdateTaskSchema>({
    defaultValues: {
      estimatedHours: task?.estimatedHours ?? 0,
      label: task?.label,
      priority: task?.priority,
      status: task?.status,
      title: task?.title ?? "",
    },
    resolver: zodResolver(updateTaskSchema),
  });

  useEffect(() => {
    if (task) {
      form.reset({
        estimatedHours: task.estimatedHours ?? 0,
        label: task.label,
        priority: task.priority,
        status: task.status,
        title: task.title ?? "",
      });
    }
  }, [task, form]);

  function onSubmit(input: UpdateTaskSchema) {
    startTransition(() => {
      if (!task) return;
      onUpdate(task.id, input);
      form.reset(input);
      props.onOpenChange?.(false);
      toast.success("Task updated");
    });
  }

  return (
    <Sheet {...props}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader className="text-left">
          <SheetTitle>Update task</SheetTitle>
          <SheetDescription>
            Update the task details and save the changes.
          </SheetDescription>
        </SheetHeader>
        <SheetPanel>
          <TaskForm<UpdateTaskSchema>
            form={form}
            formId="update-task-form"
            onSubmit={onSubmit}
          />
        </SheetPanel>
        <SheetFooter>
          <SheetClose render={<Button type="button" variant="outline" />}>
            Cancel
          </SheetClose>
          <Button disabled={isPending} form="update-task-form" type="submit">
            {isPending && <Spinner />}
            Save
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
