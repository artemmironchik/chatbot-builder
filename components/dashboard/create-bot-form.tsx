"use client";

import { ArrowRightIcon, LoaderCircleIcon, PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Button } from "~/ui/button";
import { Input } from "~/ui/input";
import { Label } from "~/ui/label";

import { createClient } from "~/lib/supabase/client";

import { ROUTES } from "~/constants/routes";

export function CreateBotForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function createBot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const supabase = createClient();
    const { data, error: createError } = await supabase.rpc("create_bot", {
      p_name: name,
    });

    if (createError) {
      setError(createError.message);
      setPending(false);
      return;
    }

    router.push(`${ROUTES.DASHBOARD}/${data.id}`);
    router.refresh();
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={createBot}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="bot-name">Chatbot name</Label>
        <Input
          autoComplete="off"
          id="bot-name"
          maxLength={60}
          minLength={2}
          name="name"
          placeholder="Acme Support"
          required
        />
      </div>
      {error ? (
        <p aria-live="polite" className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}
      <Button className="self-start" disabled={pending} type="submit">
        {pending ? <LoaderCircleIcon className="animate-spin" /> : <PlusIcon />}
        Create chatbot
        {pending ? null : <ArrowRightIcon />}
      </Button>
    </form>
  );
}
