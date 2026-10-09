"use client";
import { ArrowUpIcon, MessageCircleIcon, RotateCcwIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { refreshWorkspace } from "~/app/dashboard/workspace-actions";

import { AnswerActions } from "~/components/chat/answer-actions";
import { SuggestedQuestions } from "~/components/chat/suggested-questions";
import { VoiceInput } from "~/components/chat/voice-input";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "~/ui/input-group";

import { readAnswerStream } from "~/lib/chat/read-stream";
import { cn } from "~/lib/cn";

import { tryCatch } from "~/utils/try-catch";

type Reply = { answer: string; sources: { number: number; name: string }[] };
type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Reply["sources"];
  question?: string;
  complete?: boolean;
};
export function ChatPanel({
  name,
  greeting,
  color,
  endpoint,
  suggestedQuestion,
  beforeSend,
  composerNotice,
  setupBotId,
  suggestions = [],
  compact = false,
  voiceEnabled = false,
}: {
  name: string;
  greeting: string;
  color: string;
  endpoint: string;
  suggestedQuestion?: string;
  beforeSend?: () => boolean;
  composerNotice?: ReactNode;
  setupBotId?: string;
  suggestions?: string[];
  compact?: boolean;
  voiceEnabled?: boolean;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (suggestedQuestion) setQuestion(suggestedQuestion);
  }, [suggestedQuestion]);
  const bottom = useRef<HTMLDivElement>(null);
  const activeRequest = useRef<AbortController | null>(null);
  useEffect(() => () => activeRequest.current?.abort(), []);
  useEffect(() => {
    if (messages.length || pending)
      bottom.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages, pending]);
  async function send(input: string) {
    const text = input.trim();
    if (!text || pending || voiceBusy) return;
    if (beforeSend && !beforeSend()) return;
    setPending(true);
    setError("");
    setQuestion("");
    setMessages((current) => [
      ...current.slice(-79),
      { id: crypto.randomUUID(), role: "user", content: text },
    ]);
    const history = messages
      .filter(
        (message) =>
          message.role === "user" ||
          (message.complete && message.content.trim())
      )
      .slice(-8)
      .map(({ role, content }) => ({ role, content: content.slice(0, 2000) }));
    const replyId = crypto.randomUUID();
    const abort = new AbortController();
    activeRequest.current = abort;
    setMessages((current) => [
      ...current.slice(-79),
      { id: replyId, role: "assistant", content: "", question: text },
    ]);
    const result = await tryCatch(
      readAnswerStream(
        endpoint,
        text,
        abort.signal,
        (event) => {
          setMessages((current) =>
            current.map((message) =>
              message.id === replyId
                ? event.type === "delta"
                  ? { ...message, content: message.content + event.text }
                  : event.type === "done"
                    ? { ...message, sources: event.sources, complete: true }
                    : message
                : message
            )
          );
        },
        history
      )
    );
    if (abort.signal.aborted) return;
    if (endpoint.startsWith("/api/bots/")) await tryCatch(refreshWorkspace());
    activeRequest.current = null;
    setPending(false);
    if (!result.error && setupBotId) {
      try {
        localStorage.setItem(`askumo-tested-${setupBotId}`, "true");
        window.dispatchEvent(new Event("askumo-onboarding"));
      } catch {
        // Setup hints remain optional when browser storage is unavailable.
      }
    }

    if (result.error) {
      setError(result.error.message);
      setQuestion(text);
      setMessages((current) =>
        current.filter((message) => message.id !== replyId || message.content)
      );
    }
  }
  return (
    <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden p-0">
      <header className="flex items-center justify-between gap-3 border-b p-4">
        <div className="flex items-center gap-3">
          <span
            className="flex size-10 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: color }}
          >
            <MessageCircleIcon className="size-5" />
          </span>
          <div>
            <h2 className="font-semibold text-sm">{name}</h2>
            <p className="text-muted-foreground text-xs">Here to help</p>
          </div>
        </div>
        <Button
          aria-label="Start a new conversation"
          disabled={pending || messages.length === 0}
          onClick={() => {
            setMessages([]);
            setError("");
            setQuestion("");
          }}
          size="sm"
          variant="ghost"
        >
          <RotateCcwIcon />
        </Button>
      </header>
      <div
        aria-label="Conversation"
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-6"
        role="log"
      >
        <p className="max-w-[90%] self-start whitespace-pre-wrap rounded-2xl rounded-tl-md bg-muted p-3 text-sm leading-6">
          {greeting}
        </p>
        {messages.length === 0 ? (
          <SuggestedQuestions
            disabled={pending || voiceBusy}
            onSelect={send}
            questions={suggestions}
          />
        ) : null}
        {messages
          .filter((message) => message.content)
          .map((message) => (
            <div
              className={
                message.role === "user"
                  ? "max-w-[90%] self-end"
                  : "max-w-[90%] self-start"
              }
              key={message.id}
            >
              <p
                className={
                  message.role === "user"
                    ? "whitespace-pre-wrap rounded-2xl rounded-tr-md bg-primary p-3 text-primary-foreground text-sm leading-6"
                    : "whitespace-pre-wrap rounded-2xl rounded-tl-md bg-muted p-3 text-sm leading-6"
                }
              >
                {message.content}
              </p>
              {message.sources?.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {message.sources.map((source) => (
                    <span
                      className="rounded-md border px-2 py-1 text-muted-foreground text-xs"
                      key={source.number}
                    >
                      [{source.number}] {source.name}
                    </span>
                  ))}
                </div>
              ) : null}
              {message.role === "assistant" &&
              message.complete &&
              message.question ? (
                <AnswerActions
                  answer={message.content}
                  endpoint={endpoint}
                  id={message.id}
                  question={message.question}
                />
              ) : null}
            </div>
          ))}
        {pending ? (
          <div
            className="flex items-center gap-2 text-muted-foreground text-sm"
            role="status"
          >
            <span
              aria-hidden="true"
              className="size-2 animate-pulse rounded-sm bg-primary motion-reduce:animate-none"
            />
            Finding an answer…
          </div>
        ) : null}
        <div ref={bottom} />
      </div>
      <form
        className={cn("flex flex-col gap-3 border-t", compact ? "p-3" : "p-4")}
        onSubmit={(event) => {
          event.preventDefault();
          send(question);
        }}
      >
        {composerNotice}
        {error ? (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        ) : null}
        <InputGroup
          aria-label="Message composer"
          className={cn(
            "rounded-3xl",
            compact &&
              "[&_[data-slot=textarea]]:max-h-28 [&_[data-slot=textarea]]:min-h-10 [&_[data-slot=textarea]]:py-2 [&_[data-slot=textarea]]:max-sm:min-h-10"
          )}
        >
          <InputGroupTextarea
            aria-label="Your question"
            className="flex-1"
            disabled={pending}
            maxLength={1000}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Ask a question…"
            required
            rows={compact ? 1 : undefined}
            value={question}
          />
          <InputGroupAddon align="block-end" className="justify-end gap-2">
            {voiceEnabled ? (
              <VoiceInput
                disabled={pending}
                endpoint={endpoint}
                onBusy={setVoiceBusy}
                onError={setError}
                onText={setQuestion}
              />
            ) : null}
            <Button
              aria-label="Send question"
              className="rounded-full"
              disabled={pending || voiceBusy || !question.trim()}
              type="submit"
            >
              <ArrowUpIcon />
            </Button>
          </InputGroupAddon>
        </InputGroup>
        {voiceBusy ? (
          <p className="text-muted-foreground text-xs" role="status">
            Record up to 30 seconds. Your audio is sent to Gemini for
            transcription.
          </p>
        ) : null}
        <p className="text-center text-muted-foreground text-xs">
          Powered by Askumo · Answers may need a second look.
        </p>
      </form>
    </Card>
  );
}
