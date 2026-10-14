"use client";
import { ExternalLinkIcon, EyeIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { PdfDocumentPreview } from "~/components/dashboard/pdf-document-preview";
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

const DocxDocumentPreview = dynamic(
  () =>
    import("~/components/dashboard/docx-document-preview").then(
      (module) => module.DocxDocumentPreview
    ),
  {
    ssr: false,
    loading: () => <WorkspaceLoading label="Loading Word preview…" />,
  }
);
export function FilePreview({
  botId,
  documentId,
  mimeType,
  name,
  disabled = false,
}: {
  botId: string;
  documentId: string;
  mimeType: string;
  name: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [fileData, setFileData] = useState<ArrayBuffer | null>(null);
  const [error, setError] = useState("");
  const url = `/api/bots/${botId}/documents/${documentId}/preview`;
  useEffect(() => {
    if (!open) return;
    const abort = new AbortController();
    setText(null);
    setFileData(null);
    setError("");
    const richPreview =
      mimeType === "application/pdf" ||
      mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    tryCatch(
      (async () => {
        const response = await fetch(url, {
          headers: { Accept: richPreview ? mimeType : "application/json" },
          signal: abort.signal,
        });
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Unable to preview this file.");
        }
        if (richPreview) return response.arrayBuffer();
        const data = await response.json();
        return data.text as string;
      })()
    ).then((result) => {
      if (abort.signal.aborted) return;
      if (result.error) setError(result.error.message);
      else if (richPreview) setFileData(result.data as ArrayBuffer);
      else setText(result.data as string);
    });
    return () => abort.abort();
  }, [mimeType, open, url]);
  const richPreview =
    mimeType === "application/pdf" ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  return (
    <>
      <Button
        aria-label={`Preview ${name}`}
        disabled={disabled}
        onClick={() => setOpen(true)}
        size="sm"
        variant="ghost"
      >
        <EyeIcon />
      </Button>
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent bottomStickOnMobile={false} className="w-full max-w-5xl">
          <DialogHeader>
            <DialogTitle className="break-all pe-8">{name}</DialogTitle>
            <div className="flex items-center justify-between gap-3">
              <DialogDescription>
                File content · Only visible in your workspace
              </DialogDescription>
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
            ) : richPreview && fileData ? (
              mimeType === "application/pdf" ? (
                <PdfDocumentPreview data={fileData} />
              ) : (
                <DocxDocumentPreview data={fileData} />
              )
            ) : richPreview || text === null ? (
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
