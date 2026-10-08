"use client";
import {
  CheckIcon,
  CopyIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react";
import { useState } from "react";

import { Button } from "~/ui/button";

import { clientRequest } from "~/lib/client-request";

import { tryCatch } from "~/utils/try-catch";
export function AnswerActions({
  id,
  question,
  answer,
  endpoint,
}: {
  id: string;
  question: string;
  answer: string;
  endpoint: string;
}) {
  const [rating, setRating] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  async function rate(helpful: boolean) {
    setPending(true);
    setError("");
    const result = await tryCatch(
      clientRequest(`${endpoint}/feedback`, "POST", {
        id,
        question,
        answer,
        helpful,
      })
    );
    setPending(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setRating(helpful);
  }
  async function copy() {
    const result = await tryCatch(navigator.clipboard.writeText(answer));
    if (result.error) {
      setError("Unable to copy. Select the answer text to copy it.");
      return;
    }
    setCopied(true);
  }
  return (
    <div className="mt-2 flex flex-col gap-1">
      <div className="flex items-center gap-1">
        <Button
          aria-label="Helpful answer"
          aria-pressed={rating === true}
          disabled={pending}
          onClick={() => rate(true)}
          size="sm"
          variant={rating === true ? "secondary" : "ghost"}
        >
          <ThumbsUpIcon />
        </Button>
        <Button
          aria-label="Unhelpful answer"
          aria-pressed={rating === false}
          disabled={pending}
          onClick={() => rate(false)}
          size="sm"
          variant={rating === false ? "secondary" : "ghost"}
        >
          <ThumbsDownIcon />
        </Button>
        <Button
          aria-label={copied ? "Answer copied" : "Copy answer"}
          onClick={copy}
          size="sm"
          variant="ghost"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </Button>
        {rating === null ? null : (
          <span className="ml-1 text-muted-foreground text-xs" role="status">
            Thanks for your feedback
          </span>
        )}
      </div>
      {error ? (
        <p className="text-destructive text-xs" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
