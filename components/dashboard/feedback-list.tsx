"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ChatPanel } from "~/components/chat/chat-panel";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/ui/dialog";
import { Textarea } from "~/ui/textarea";

import { clientRequest } from "~/lib/client-request";

import type { BotRow, Database } from "~/types/database";

import { tryCatch } from "~/utils/try-catch";

type Feedback = Pick<
  Database["public"]["Tables"]["answer_feedback"]["Row"],
  | "id"
  | "question"
  | "answer"
  | "helpful"
  | "created_at"
  | "review_note"
  | "reviewed_at"
>;
export function FeedbackList({
  items,
  botId,
  bot,
  voiceEnabled,
}: {
  items: Feedback[];
  voiceEnabled: boolean;
  botId: string;
  bot: Pick<BotRow, "name" | "greeting" | "theme_color">;
}) {
  const router = useRouter();
  const [view, setView] = useState("attention");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [retest, setRetest] = useState<Feedback | null>(null);
  const filtered = items.filter((item) =>
    view === "helpful"
      ? item.helpful
      : view === "reviewed"
        ? Boolean(item.reviewed_at)
        : !(item.helpful || item.reviewed_at)
  );
  async function review(item: Feedback, reviewed: boolean) {
    setBusy(item.id);
    setError("");
    const result = await tryCatch(
      clientRequest(`/api/bots/${botId}/feedback/${item.id}`, "PATCH", {
        reviewed,
        note: notes[item.id] ?? item.review_note,
      })
    );
    setBusy(null);
    if (result.error) setError(result.error.message);
    else router.refresh();
  }
  return (
    <div className="flex flex-col gap-4">
      <div
        aria-label="Filter answer feedback"
        className="flex flex-wrap gap-2"
        role="group"
      >
        {[
          {
            value: "attention",
            label: "Needs attention",
            count: items.filter((item) => !(item.helpful || item.reviewed_at))
              .length,
          },
          {
            value: "helpful",
            label: "Helpful answers",
            count: items.filter((item) => item.helpful).length,
          },
          {
            value: "reviewed",
            label: "Reviewed",
            count: items.filter((item) => item.reviewed_at).length,
          },
        ].map((tab) => (
          <Button
            aria-pressed={view === tab.value}
            key={tab.value}
            onClick={() => setView(tab.value)}
            variant={view === tab.value ? "secondary" : "outline"}
          >
            {`${tab.label} (${tab.count})`}
          </Button>
        ))}
      </div>
      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}
      {filtered.length ? (
        filtered.map((item) => (
          <Card className="gap-3 p-5" key={item.id}>
            <div className="flex justify-between gap-4">
              <span className="rounded-md border px-2 py-1 text-xs">
                {item.helpful ? "Helpful" : "Needs improvement"}
              </span>
              <time
                className="text-muted-foreground text-xs"
                dateTime={item.created_at}
              >
                {item.created_at.slice(0, 10)}
              </time>
            </div>
            <h2 className="font-semibold text-sm">{item.question}</h2>
            <p className="whitespace-pre-wrap text-muted-foreground text-sm leading-6">
              {item.answer}
            </p>
            {item.helpful ? null : (
              <div className="flex flex-col items-start gap-3 border-t pt-3">
                <p className="text-muted-foreground text-xs">
                  Check whether the answer is missing information or uses an
                  outdated source. Update your knowledge, then try the question
                  again.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    render={<Link href={`/dashboard/${botId}/knowledge`} />}
                    size="sm"
                  >
                    Update knowledge
                  </Button>
                  <Button
                    onClick={() => setRetest(item)}
                    size="sm"
                    variant="outline"
                  >
                    Retest this question
                  </Button>
                </div>
                <Textarea
                  aria-label="Review note"
                  className="w-full"
                  maxLength={500}
                  onChange={(event) =>
                    setNotes((current) => ({
                      ...current,
                      [item.id]: event.target.value,
                    }))
                  }
                  placeholder="What did you improve?"
                  value={notes[item.id] ?? item.review_note}
                />
                <Button
                  disabled={busy !== null}
                  onClick={() => review(item, !item.reviewed_at)}
                  size="sm"
                  variant="outline"
                >
                  {busy === item.id
                    ? "Saving…"
                    : item.reviewed_at
                      ? "Reopen review"
                      : "Mark reviewed"}
                </Button>
              </div>
            )}
          </Card>
        ))
      ) : (
        <Card className="items-center gap-3 p-10 text-center">
          <h2 className="font-heading font-semibold text-xl">
            {view === "helpful"
              ? "No helpful ratings yet"
              : view === "reviewed"
                ? "No reviewed answers yet"
                : "No answers need attention yet"}
          </h2>
          <p className="max-w-md text-muted-foreground text-sm">
            {view === "helpful"
              ? "Positive ratings show which questions your chatbot answers well."
              : view === "reviewed"
                ? "Reviewed answers and your notes will appear here."
                : "When someone marks an answer as unhelpful, review it here to find gaps in your knowledge."}
          </p>
        </Card>
      )}
      <Dialog
        onOpenChange={(open) => {
          if (!open) setRetest(null);
        }}
        open={Boolean(retest)}
      >
        <DialogContent bottomStickOnMobile={false} className="w-full max-w-4xl">
          <DialogHeader>
            <DialogTitle>Retest this question</DialogTitle>
            <DialogDescription>
              Check your current knowledge before marking the answer reviewed.
            </DialogDescription>
          </DialogHeader>
          {retest ? (
            <div className="h-[65dvh]">
              <ChatPanel
                color={bot.theme_color}
                endpoint={`/api/bots/${botId}/chat`}
                greeting={bot.greeting}
                name={bot.name}
                suggestedQuestion={retest.question}
                voiceEnabled={voiceEnabled}
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
