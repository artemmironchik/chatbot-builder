"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { TaskForm } from "~/app/showcase/_components/data-table/task-form";
import {
  type CreateTaskSchema,
  createTaskSchema,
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
  SheetTrigger,
} from "~/ui/sheet";
import { Spinner } from "~/ui/spinner";
import { toast } from "~/ui/toast-helpers";

interface CreateTaskSheetProps {
  onCreate: (input: CreateTaskSchema) => void;
}

export function CreateTaskSheet({ onCreate }: CreateTaskSheetProps) {
  // React Compiler carve-out: react-hook-form mutates form state internally;
  // memoization mis-caches reads. See `react-compiler-carveout` skill.
  "use no memo";

  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<CreateTaskSchema>({
    defaultValues: {
      estimatedHours: 0,
      label: "bug",
      priority: "low",
      status: "todo",
      title: "",
    },
    resolver: zodResolver(createTaskSchema),
  });

  function onSubmit(input: CreateTaskSchema) {
    startTransition(() => {
      onCreate(input);
      form.reset();
      setOpen(false);
      toast.success("Task created");
    });
  }

  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger render={<Button size="sm" variant="outline" />}>
        <PlusIcon aria-hidden="true" />
        New task
      </SheetTrigger>
      <SheetContent className="sm:max-w-md">
        <SheetHeader className="text-left">
          <SheetTitle>Create task</SheetTitle>
          <SheetDescription>Add a new task to the board.</SheetDescription>
        </SheetHeader>
        <SheetPanel>
          <TaskForm<CreateTaskSchema>
            form={form}
            formId="create-task-form"
            onSubmit={onSubmit}
          />
        </SheetPanel>
        <SheetFooter>
          <SheetClose render={<Button type="button" variant="outline" />}>
            Cancel
          </SheetClose>
          <Button disabled={isPending} form="create-task-form" type="submit">
            {isPending && <Spinner />}
            Create
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
