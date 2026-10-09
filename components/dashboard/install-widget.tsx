"use client";
import { CheckIcon, CopyIcon, ExternalLinkIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { clientRequest } from "~/lib/client-request";

import { tryCatch } from "~/utils/try-catch";
export function InstallWidget({
  botId,
  published,
  hasKnowledge,
}: {
  botId: string;
  published: boolean;
  hasKnowledge: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const snippet = `<script src="${origin}/widget.js" data-bot="${botId}" defer></script>`;
  async function publish() {
    setPending(true);
    setError("");
    const result = await tryCatch(
      clientRequest(`/api/bots/${botId}/publish`, "POST", {
        published: !published,
      })
    );
    setPending(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    router.refresh();
  }
  async function copy() {
    const result = await tryCatch(navigator.clipboard.writeText(snippet));
    if (result.error) {
      setError("Copy the code below to install your widget.");
      return;
    }
    setCopied(true);
  }
  return (
    <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card className="min-w-0 gap-5 p-5 sm:p-6">
        <h2 className="font-heading font-semibold text-lg">
          A helpful assistant, on your website
        </h2>
        <p className="text-muted-foreground text-sm leading-6">
          Publish your chatbot, then paste this code before the closing body tag
          on your website.
        </p>
        <pre className="max-w-full overflow-x-auto rounded-xl border bg-muted p-4 text-xs leading-6">
          <code suppressHydrationWarning>{snippet}</code>
        </pre>
        <div className="flex flex-wrap gap-3">
          <Button disabled={!published} onClick={copy} variant="outline">
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? "Copied" : "Copy embed code"}
          </Button>
          {published ? (
            <Button
              render={
                <a
                  href={`/widget/${botId}`}
                  rel="noopener noreferrer"
                  target="_blank"
                />
              }
              variant="ghost"
            >
              Open assistant
              <ExternalLinkIcon />
            </Button>
          ) : null}
        </div>
        <p className="text-muted-foreground text-xs">
          The widget adapts to desktop and mobile screens. Your original files
          stay private.
        </p>
      </Card>
      <Card className="gap-4 p-5 sm:p-6">
        <span className="w-fit rounded-full border px-3 py-1 text-xs">
          {published ? "Published" : "Private"}
        </span>
        <h2 className="font-heading font-semibold text-lg">
          {published ? "Ready to answer" : "Ready to go live?"}
        </h2>
        <p className="text-muted-foreground text-sm leading-6">
          {published
            ? "Anyone with your widget link can ask questions using this chatbot’s knowledge. Unpublish to stop new conversations."
            : "Publishing makes this chatbot and its knowledge answers available through your widget."}
        </p>
        {hasKnowledge ? null : (
          <p className="text-muted-foreground text-sm">
            Add a ready knowledge source first.
          </p>
        )}
        <Button
          disabled={pending || !(published || hasKnowledge)}
          onClick={publish}
          variant={published ? "outline" : "default"}
        >
          {pending
            ? "Updating…"
            : published
              ? "Unpublish chatbot"
              : "Publish chatbot"}
        </Button>
        {error ? (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        ) : null}
      </Card>
    </div>
  );
}
