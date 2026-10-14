"use client";

import { LoaderCircleIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/ui/alert-dialog";
import { Button } from "~/ui/button";
import { Input } from "~/ui/input";
import { Label } from "~/ui/label";
import { toast } from "~/ui/toast-helpers";

import { clientRequest } from "~/lib/client-request";

import type { BotRow } from "~/types/database";

import { tryCatch } from "~/utils/try-catch";

export function DeleteBot({
  bot,
  onPendingChange,
}: {
  bot: Pick<BotRow, "id" | "name" | "deletion_started_at">;
  onPendingChange: (pending: boolean) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);

  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name !== bot.name || pending) return;
    setPending(true);
    onPendingChange(true);
    const { error } = await tryCatch(
      clientRequest(`/api/bots/${bot.id}`, "DELETE", { name })
    );
    if (error) {
      setPending(false);
      onPendingChange(false);
      toast.error(error.message);
      router.refresh();
      return;
    }
    setOpen(false);
    toast.success("Chatbot deleted.", { duration: 3000 });
    // Drop the deleted route and cached workspace counts together.
    window.location.replace("/dashboard");
  }

  return (
    <section
      aria-labelledby="delete-chatbot-heading"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <h2
          className="font-heading font-semibold text-2xl"
          id="delete-chatbot-heading"
        >
          Delete chatbot
        </h2>
        <p className="text-muted-foreground text-sm">
          Permanently remove this chatbot and its data.
        </p>
      </div>
      <div className="flex items-start gap-4 rounded-xl border border-destructive/30 bg-destructive/5 p-5 sm:p-6">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive text-destructive-on-fill">
          <TriangleAlertIcon aria-hidden="true" className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col items-start gap-3">
          <p className="font-medium text-sm">
            Deleting this chatbot also removes its files, knowledge, and
            feedback.
          </p>
          <p className="text-muted-foreground text-sm leading-6">
            Download any files you want to keep first. The website widget will
            stop working. This action cannot be undone.
          </p>
          {bot.deletion_started_at ? (
            <p className="text-destructive text-sm" role="status">
              Deletion did not finish. Retry to complete cleanup; this chatbot
              is already unpublished.
            </p>
          ) : null}
          <AlertDialog
            onOpenChange={(next) => {
              if (pending) return;
              setOpen(next);
              if (next) setName("");
            }}
            open={open}
          >
            <AlertDialogTrigger render={<Button variant="destructive" />}>
              <Trash2Icon />
              {bot.deletion_started_at ? "Retry deletion" : "Delete chatbot"}
            </AlertDialogTrigger>
            <AlertDialogPopup>
              <form onSubmit={remove}>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {bot.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    All files, indexed knowledge, and feedback for this chatbot
                    will be permanently removed. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="flex flex-col gap-2 px-6 pb-6">
                  <Label htmlFor="confirm-bot-name">
                    Type <strong className="break-all">{bot.name}</strong> to
                    confirm
                  </Label>
                  <Input
                    aria-label="Confirm chatbot name"
                    autoComplete="off"
                    disabled={pending}
                    id="confirm-bot-name"
                    maxLength={60}
                    onChange={(event) => setName(event.target.value)}
                    required
                    value={name}
                  />
                  <p className="text-muted-foreground text-xs">
                    The name must match exactly.
                  </p>
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={pending}>
                    Keep chatbot
                  </AlertDialogCancel>
                  <Button
                    disabled={pending || name !== bot.name}
                    type="submit"
                    variant="destructive"
                  >
                    {pending ? (
                      <LoaderCircleIcon
                        aria-hidden="true"
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2Icon aria-hidden="true" />
                    )}
                    {pending ? "Deleting…" : "Permanently delete"}
                  </Button>
                </AlertDialogFooter>
              </form>
            </AlertDialogPopup>
          </AlertDialog>
        </div>
      </div>
    </section>
  );
}
