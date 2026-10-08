"use client";
import { FileTextIcon, LoaderCircleIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { FilePreview } from "~/components/dashboard/file-preview";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/ui/alert-dialog";
import { Button } from "~/ui/button";
import { Card } from "~/ui/card";
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadDropzoneContent,
  FileUploadDropzoneDescription,
  FileUploadDropzoneIcon,
  FileUploadDropzoneMessage,
  FileUploadDropzoneTitle,
  FileUploadTrigger,
} from "~/ui/file-upload";

import { clientRequest } from "~/lib/client-request";
import { createClient } from "~/lib/supabase/client";

import type { DocumentRow } from "~/types/database";

import { tryCatch } from "~/utils/try-catch";

type Source = Pick<
  DocumentRow,
  | "id"
  | "original_name"
  | "status"
  | "byte_size"
  | "created_at"
  | "chunk_count"
  | "processing_error"
  | "processing_started_at"
>;
export function KnowledgeSources({
  botId,
  documents,
  fileLimit,
  accountFileCount,
}: {
  botId: string;
  documents: Source[];
  fileLimit: number;
  accountFileCount: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [now, setNow] = useState(0);
  const hasProcessing = documents.some(
    (document) => document.status === "processing"
  );
  useEffect(() => {
    if (!hasProcessing) return;
    const interval = setInterval(() => {
      setNow(Date.now());
      router.refresh();
    }, 5000);
    return () => clearInterval(interval);
  }, [hasProcessing, router]);
  async function process(id: string) {
    setBusy(id);
    setError("");
    setNotice("");
    const { error: processError } = await tryCatch(
      clientRequest(`/api/bots/${botId}/documents/${id}/process`, "POST")
    );
    setBusy(null);
    router.refresh();
    if (processError) setError(processError.message);
    else setNotice("Source ready for questions.");
  }
  async function upload(selected: File[]) {
    const file = selected[0];
    if (!file) return;
    setPending(true);
    setError("");
    setNotice("");
    const { error: uploadError } = await tryCatch(
      (async () => {
        const upload = await clientRequest<{
          id: string;
          path: string;
          mime: string;
        }>(`/api/bots/${botId}/documents`, "POST", {
          name: file.name,
          size: file.size,
        });
        const { error: storageError } = await createClient()
          .storage.from("knowledge")
          .upload(upload.path, file, {
            contentType: upload.mime,
            upsert: false,
          });
        if (storageError) {
          await tryCatch(
            clientRequest(`/api/bots/${botId}/documents/${upload.id}`, "DELETE")
          );
          throw new Error("Upload failed. Please try again.");
        }
        await clientRequest(
          `/api/bots/${botId}/documents/${upload.id}/process`,
          "POST"
        );
      })()
    );
    setPending(false);
    setFiles([]);
    router.refresh();
    if (uploadError) setError(uploadError.message);
    else setNotice("Source ready for questions.");
  }
  async function remove(id: string) {
    setBusy(id);
    setError("");
    setNotice("");
    const { error: removeError } = await tryCatch(
      clientRequest(`/api/bots/${botId}/documents/${id}`, "DELETE")
    );
    setBusy(null);
    if (removeError) setError(removeError.message);
    else {
      setNotice("Source removed.");
      router.refresh();
    }
  }
  return (
    <div className="flex flex-col gap-6">
      <Card className="gap-4 p-5 sm:p-6">
        <FileUpload
          accept=".pdf,.txt,.md,.markdown"
          disabled={pending || accountFileCount >= fileLimit}
          label="Upload a knowledge file"
          maxFiles={1}
          maxSize={3}
          onAccept={upload}
          onFileReject={(_file, message) => setError(message)}
          onValueChange={setFiles}
          value={files}
        >
          <FileUploadDropzone>
            <FileUploadDropzoneContent>
              <FileUploadDropzoneIcon />
              <FileUploadDropzoneTitle>
                {pending
                  ? "Uploading and processing your file…"
                  : "Drop a file here to add knowledge"}
              </FileUploadDropzoneTitle>
              <FileUploadDropzoneDescription>
                PDF, TXT, or Markdown · Up to 3 MB per file
              </FileUploadDropzoneDescription>
            </FileUploadDropzoneContent>
            <FileUploadDropzoneMessage />
            <FileUploadTrigger render={<Button variant="outline" />}>
              Browse files
            </FileUploadTrigger>
          </FileUploadDropzone>
        </FileUpload>
        <p className="text-muted-foreground text-xs">
          {accountFileCount} of {fileLimit} sources used across this account.
          Original files stay private to your workspace.
        </p>
      </Card>
      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="text-sm text-success-foreground" role="status">
          {notice}
        </p>
      ) : null}
      <section className="flex flex-col gap-3">
        <h2 className="font-heading font-semibold text-xl">Your sources</h2>
        {documents.length ? (
          <ul className="flex flex-col gap-3">
            {documents.map((document) => (
              <li key={document.id}>
                <Card className="gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FileTextIcon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-sm">
                        {document.original_name}
                      </p>
                      <p className="mt-1 text-muted-foreground text-xs">
                        {Math.ceil(document.byte_size / 1024)} KB ·{" "}
                        {document.created_at.slice(0, 10)}
                      </p>
                      {document.processing_error ? (
                        <p className="mt-2 text-destructive text-xs">
                          {document.processing_error}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-3">
                    <span className="text-muted-foreground text-xs capitalize">
                      {document.status === "ready"
                        ? `${document.chunk_count} sections ready`
                        : document.status}
                    </span>
                    {document.status === "queued" ||
                    document.status === "failed" ||
                    (document.status === "processing" &&
                      document.processing_started_at &&
                      now - Date.parse(document.processing_started_at) >
                        120_000) ? (
                      <Button
                        disabled={busy !== null}
                        onClick={() => process(document.id)}
                        size="sm"
                        variant="outline"
                      >
                        {busy === document.id ? (
                          <LoaderCircleIcon className="animate-spin" />
                        ) : null}
                        Retry processing
                      </Button>
                    ) : null}
                    <FilePreview
                      botId={botId}
                      documentId={document.id}
                      name={document.original_name}
                    />
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            aria-label={`Remove ${document.original_name}`}
                            disabled={
                              busy === document.id ||
                              document.status === "processing"
                            }
                            size="sm"
                            variant="ghost"
                          >
                            {busy === document.id ? (
                              <LoaderCircleIcon className="animate-spin" />
                            ) : (
                              <Trash2Icon />
                            )}
                          </Button>
                        }
                      />
                      <AlertDialogPopup>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Remove this source?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            “{document.original_name}” and its indexed knowledge
                            will be removed. You can upload it again later.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep source</AlertDialogCancel>
                          <AlertDialogClose
                            render={
                              <Button
                                onClick={() => remove(document.id)}
                                variant="destructive"
                              />
                            }
                          >
                            Remove source
                          </AlertDialogClose>
                        </AlertDialogFooter>
                      </AlertDialogPopup>
                    </AlertDialog>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <Card className="items-center gap-3 border-dashed p-8 text-center">
            <FileTextIcon className="size-8 text-muted-foreground" />
            <h3 className="font-medium">Your knowledge starts here</h3>
            <p className="max-w-sm text-muted-foreground text-sm leading-6">
              Add a help document, FAQ, or policy so your assistant has useful
              information to work with.
            </p>
          </Card>
        )}
      </section>
    </div>
  );
}
