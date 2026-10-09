"use client";

import { ArrowRightIcon, LoaderCircleIcon, PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { refreshWorkspace } from "~/app/dashboard/workspace-actions";

import { Button } from "~/ui/button";
import { Input } from "~/ui/input";
import { Label } from "~/ui/label";
import { toast } from "~/ui/toast-helpers";

import { createClient } from "~/lib/supabase/client";

import { ROUTES } from "~/constants/routes";

import { tryCatch } from "~/utils/try-catch";

export function CreateBotForm({ onCreated }: { onCreated?: () => void }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function createBot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const supabase = createClient();
    const { data, error: createError } = await supabase.rpc("create_bot", {
      p_name: name,
    });

    if (createError) {
      toast.error(createError.message);
      setPending(false);
      return;
    }

    const refreshed = await tryCatch(refreshWorkspace());
    if (refreshed.error)
      toast.error(
        "Couldn’t refresh the workspace. Reload to see the latest changes."
      );
    onCreated?.();
    router.push(`${ROUTES.DASHBOARD}/${data.id}`);
    router.refresh();
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={createBot}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="bot-name">Chatbot name</Label>
        <Input
          aria-label="Chatbot name"
          autoComplete="off"
          id="bot-name"
          maxLength={60}
          minLength={2}
          name="name"
          placeholder="Acme Support"
          required
        />
      </div>
      <Button className="self-start" disabled={pending} type="submit">
        {pending ? <LoaderCircleIcon className="animate-spin" /> : <PlusIcon />}
        Create chatbot
        {pending ? null : <ArrowRightIcon />}
      </Button>
    </form>
  );
}
