"use client";

import { TrashIcon } from "lucide-react";
import { type ReactNode, useTransition } from "react";

import type { Task } from "~/app/showcase/_components/data-table/data";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "~/ui/drawer";
import { Spinner } from "~/ui/spinner";
import { toast } from "~/ui/toast-helpers";

import { useMediaQuery } from "~/hooks/use-media-query";

import { tryCatchSync } from "~/utils/try-catch";

interface DeleteTasksDialogProps {
  onDelete: (ids: string[]) => void;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
  open?: boolean;
  showTrigger?: boolean;
  tasks: Task[];
}

export function DeleteTasksDialog({
  tasks,
  showTrigger = true,
  onDelete,
  onSuccess,
  ...props
}: DeleteTasksDialogProps) {
  const [isPending, startTransition] = useTransition();
  const isDesktop = useMediaQuery("(min-width: 640px)");

  function onConfirm() {
    startTransition(() => {
      // Sync `onDelete` here. Real apps wiring an async server mutation should
      // await it and gate the success toast on resolution to avoid false
      // positives when the request fails.
      const { error } = tryCatchSync(() => onDelete(tasks.map((t) => t.id)));
      if (error) return;

      props.onOpenChange?.(false);
      toast.success(
        `Deleted ${tasks.length} task${tasks.length === 1 ? "" : "s"}`
      );
      onSuccess?.();
    });
  }

  const body: ReactNode = (
    <>
      <span className="font-medium">{tasks.length}</span>
      {tasks.length === 1 ? " task" : " tasks"} will be permanently removed.
    </>
  );

  if (isDesktop) {
    return (
      <Dialog {...props}>
        {showTrigger && (
          <DialogTrigger
            render={<Button size="sm" variant="destructive-outline" />}
          >
            <TrashIcon aria-hidden="true" />
            Delete
            <Badge className="font-mono" size="sm" variant="secondary">
              {tasks.length}
            </Badge>
          </DialogTrigger>
        )}
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. {body}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:space-x-0">
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              aria-label="Delete selected rows"
              disabled={isPending}
              onClick={onConfirm}
              variant="destructive"
            >
              {isPending && <Spinner />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer {...props}>
      {showTrigger && (
        <DrawerTrigger
          render={<Button size="sm" variant="destructive-outline" />}
        >
          <TrashIcon aria-hidden="true" />
          Delete
          <Badge className="font-mono" size="sm" variant="secondary">
            {tasks.length}
          </Badge>
        </DrawerTrigger>
      )}
      <DrawerPopup>
        <DrawerHeader>
          <DrawerTitle>Are you absolutely sure?</DrawerTitle>
          <DrawerDescription>
            This action cannot be undone. {body}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="gap-2 sm:space-x-0">
          <DrawerClose render={<Button variant="outline" />}>
            Cancel
          </DrawerClose>
          <Button
            aria-label="Delete selected rows"
            disabled={isPending}
            onClick={onConfirm}
            variant="destructive"
          >
            {isPending && <Spinner />}
            Delete
          </Button>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
