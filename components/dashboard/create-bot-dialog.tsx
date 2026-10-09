"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CreateBotForm } from "~/components/dashboard/create-bot-form";

import { Button } from "~/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/ui/dialog";

export function CreateBotDialog({
  atLimit,
  canUpgrade,
  className,
  onCreated,
}: {
  atLimit: boolean;
  canUpgrade: boolean;
  className?: string;
  onCreated?: () => void;
}) {
  const [open, setOpen] = useState(false);

  if (atLimit && !canUpgrade)
    return (
      <Button
        className={className}
        disabled
        title="Your plan’s chatbot limit has been reached."
      >
        <PlusIcon />
        Create chatbot
      </Button>
    );

  if (atLimit)
    return (
      <Button
        className={className}
        render={<Link href="/dashboard/billing" />}
        variant="outline"
      >
        Upgrade to add a chatbot
      </Button>
    );

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger render={<Button className={className} />}>
        <PlusIcon />
        Create chatbot
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create chatbot</DialogTitle>
          <DialogDescription>
            Give your assistant a name. You can add knowledge and customize it
            next.
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-6">
          <CreateBotForm
            onCreated={() => {
              setOpen(false);
              onCreated?.();
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
