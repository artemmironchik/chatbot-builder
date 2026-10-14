"use client";
import {
  CheckIcon,
  EyeIcon,
  LoaderCircleIcon,
  MessageCircleIcon,
  SaveIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { SuggestedQuestions } from "~/components/chat/suggested-questions";
import { DeleteBot } from "~/components/dashboard/delete-bot";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/ui/dialog";
import { Input } from "~/ui/input";
import { Label } from "~/ui/label";
import { Textarea } from "~/ui/textarea";
import { toast } from "~/ui/toast-helpers";

import { clientRequest } from "~/lib/client-request";

import type { BotRow } from "~/types/database";

import { tryCatch } from "~/utils/try-catch";

type Settings = Pick<
  BotRow,
  | "name"
  | "description"
  | "greeting"
  | "instructions"
  | "theme_color"
  | "suggested_questions"
>;
export function BotSettings({ bot }: { bot: BotRow }) {
  const router = useRouter();
  const [values, setValues] = useState<Settings>({
    name: bot.name,
    description: bot.description,
    greeting: bot.greeting,
    instructions: bot.instructions ?? "",
    theme_color: bot.theme_color,
    suggested_questions: bot.suggested_questions ?? [],
  });
  const [pending, setPending] = useState(false);
  const [deletingBot, setDeletingBot] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const timeout = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(timeout);
  }, [saved]);
  function update(
    key: Exclude<keyof Settings, "suggested_questions">,
    value: string
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setSaved(false);
    const { error: saveError } = await tryCatch(
      clientRequest(`/api/bots/${bot.id}`, "PATCH", {
        ...values,
        suggested_questions: values.suggested_questions
          .map((question) => question.trim())
          .filter(Boolean),
      })
    );
    setPending(false);
    if (saveError) {
      toast.error(saveError.message);
      return;
    }
    setSaved(true);
    router.refresh();
  }
  return (
    <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-8">
        <Dialog>
          <DialogTrigger
            render={
              <Button
                className="self-start xl:hidden"
                disabled={deletingBot || Boolean(bot.deletion_started_at)}
                variant="outline"
              />
            }
          >
            <EyeIcon />
            Open preview
          </DialogTrigger>
          <DialogContent bottomStickOnMobile={false} className="max-w-md">
            <DialogHeader>
              <DialogTitle>Chatbot preview</DialogTitle>
              <DialogDescription>
                See how your appearance and greeting look before saving.
              </DialogDescription>
            </DialogHeader>
            <div className="min-h-0 overflow-y-auto px-4 pb-4 sm:px-6 sm:pb-6">
              <SettingsPreview values={values} />
            </div>
          </DialogContent>
        </Dialog>
        <form className="flex flex-col gap-6" onSubmit={save}>
          <fieldset
            className="flex min-w-0 flex-col gap-6"
            disabled={
              pending || deletingBot || Boolean(bot.deletion_started_at)
            }
          >
            <Card className="gap-5 p-5 sm:p-6">
              <h2 className="font-heading font-semibold text-lg">
                Chatbot details
              </h2>
              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-name">Chatbot name</Label>
                <Input
                  id="settings-name"
                  maxLength={60}
                  minLength={2}
                  onChange={(event) => update("name", event.target.value)}
                  required
                  value={values.name}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-description">Description</Label>
                <Input
                  aria-label="Description"
                  id="settings-description"
                  maxLength={240}
                  onChange={(event) =>
                    update("description", event.target.value)
                  }
                  placeholder="Help customers with orders and returns"
                  value={values.description}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-greeting">Welcome message</Label>
                <Textarea
                  id="settings-greeting"
                  maxLength={240}
                  onChange={(event) => update("greeting", event.target.value)}
                  required
                  value={values.greeting}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-instructions">Response style</Label>
                <Textarea
                  aria-label="Response style"
                  id="settings-instructions"
                  maxLength={1000}
                  onChange={(event) =>
                    update("instructions", event.target.value)
                  }
                  placeholder="Be warm, clear, and concise."
                  value={values.instructions}
                />
                <p className="text-muted-foreground text-xs">
                  Set the tone. Answers will stay grounded in your knowledge.
                </p>
              </div>
            </Card>
            <Card className="gap-5 p-5 sm:p-6">
              <div>
                <h2 className="font-heading font-semibold text-lg">
                  Suggested questions
                </h2>
                <p className="mt-1 text-muted-foreground text-sm">
                  Offer up to 3 starting questions. Leave any field blank to
                  hide it.
                </p>
              </div>
              {[0, 1, 2].map((index) => (
                <div className="flex flex-col gap-2" key={index}>
                  <Label htmlFor={`suggested-question-${index}`}>
                    Question {index + 1}
                  </Label>
                  <Input
                    aria-label={`Question ${index + 1}`}
                    id={`suggested-question-${index}`}
                    maxLength={120}
                    onChange={(event) => {
                      const questions = [...values.suggested_questions];
                      questions[index] = event.target.value;
                      setValues((current) => ({
                        ...current,
                        suggested_questions: questions,
                      }));
                      setSaved(false);
                    }}
                    placeholder="What can you help me with?"
                    value={values.suggested_questions[index] ?? ""}
                  />
                </div>
              ))}
            </Card>
            <Card className="gap-4 p-5 sm:p-6">
              <h2 className="font-heading font-semibold text-lg">Appearance</h2>
              <div className="flex items-center gap-3">
                <input
                  aria-label="Choose accent color"
                  className="size-10 cursor-pointer rounded-lg border bg-transparent p-1"
                  onChange={(event) =>
                    update("theme_color", event.target.value)
                  }
                  type="color"
                  value={values.theme_color}
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="settings-color">Accent color</Label>
                  <Input
                    id="settings-color"
                    maxLength={7}
                    onChange={(event) =>
                      update("theme_color", event.target.value)
                    }
                    pattern="#[0-9a-fA-F]{6}"
                    required
                    value={values.theme_color}
                  />
                </div>
              </div>
              <p className="text-muted-foreground text-xs">
                Used for the widget launcher and conversation highlights.
              </p>
            </Card>
            <div className="flex flex-wrap items-center justify-end gap-3">
              {saved ? (
                <span
                  className="inline-flex items-center gap-1.5 text-sm text-success-foreground"
                  role="status"
                >
                  <CheckIcon className="size-4" />
                  Changes saved
                </span>
              ) : null}
              <Button disabled={pending} type="submit">
                {pending ? (
                  <LoaderCircleIcon className="animate-spin" />
                ) : (
                  <SaveIcon />
                )}
                Save changes
              </Button>
            </div>
          </fieldset>
        </form>
        <DeleteBot bot={bot} onPendingChange={setDeletingBot} />
      </div>
      <section
        aria-label="Live preview"
        className="hidden flex-col gap-3 xl:flex"
      >
        <h2 className="font-medium text-sm">Live preview</h2>
        <SettingsPreview values={values} />
      </section>
    </div>
  );
}

function SettingsPreview({ values }: { values: Settings }) {
  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex items-center gap-3 border-b p-4">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-xl text-white"
          style={{ backgroundColor: values.theme_color }}
        >
          <MessageCircleIcon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="break-words font-semibold text-sm">
            {values.name || "Your assistant"}
          </p>
          <p className="text-muted-foreground text-xs">Ask a question</p>
        </div>
      </div>
      <div className="flex min-h-72 flex-col gap-4 p-4">
        <p className="max-w-[90%] break-words rounded-2xl rounded-tl-md bg-muted p-3 text-sm leading-6">
          {values.greeting || "Welcome!"}
        </p>
        <SuggestedQuestions
          questions={values.suggested_questions
            .map((question) => question.trim())
            .filter(Boolean)}
        />
      </div>
      <div className="border-t p-4 text-muted-foreground text-sm">
        Type your question…
      </div>
    </Card>
  );
}
