"use client";
import { ExternalLinkIcon, EyeIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { Button } from "~/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/ui/dialog";

import { tryCatch } from "~/utils/try-catch";
export function FilePreview({
  botId,
  documentId,
  name,
}: {
  botId: string;
  documentId: string;
  name: string;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState("");
  const url = `/api/bots/${botId}/documents/${documentId}/preview`;
  useEffect(() => {
    if (!open) return;
    const abort = new AbortController();
    setText(null);
    setError("");
    tryCatch(
      (async () => {
        const response = await fetch(url, {
          headers: { Accept: "application/json" },
          signal: abort.signal,
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Unable to preview this file.");
        return data.text as string;
      })()
    ).then((result) => {
      if (abort.signal.aborted) return;
      if (result.error) setError(result.error.message);
      else setText(result.data);
    });
    return () => abort.abort();
  }, [open, url]);
  return (
    <>
      <Button
        aria-label={`Preview ${name}`}
        onClick={() => setOpen(true)}
        size="sm"
        variant="ghost"
      >
        <EyeIcon />
      </Button>
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent bottomStickOnMobile={false} className="w-full max-w-5xl">
          <DialogHeader>
            <div className="flex flex-wrap items-start justify-between gap-3 pe-8">
              <div className="min-w-0 flex-1 space-y-2">
                <DialogTitle className="break-all">{name}</DialogTitle>
                <DialogDescription>
                  File content · Only visible in your workspace
                </DialogDescription>
              </div>
              <Button
                className="shrink-0 text-muted-foreground"
                render={
                  <a href={url} rel="noopener noreferrer" target="_blank" />
                }
                size="sm"
                variant="ghost"
              >
                Open original
                <ExternalLinkIcon />
              </Button>
            </div>
          </DialogHeader>
          <div className="h-[65dvh] overflow-y-auto rounded-lg border bg-muted p-4">
            {error ? (
              <p className="text-destructive text-sm" role="alert">
                {error}
              </p>
            ) : text === null ? (
              <WorkspaceLoading label="Loading file…" />
            ) : (
              <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-7">
                {text || "This file has no readable text."}
              </pre>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
