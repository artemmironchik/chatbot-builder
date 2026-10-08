"use client";
import {
  FileTextIcon,
  LoaderCircleIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react";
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
import { InputGroup, InputGroupAddon, InputGroupInput } from "~/ui/input-group";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";
import { toast } from "~/ui/toast-helpers";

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
  const [search, setSearch] = useState("");
  const [documentType, setDocumentType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(0);
  const matches = documents
    .filter(
      (document) =>
        document.original_name
          .toLowerCase()
          .includes(search.trim().toLowerCase()) &&
        (documentType === "all" ||
          sourceType(document.original_name) === documentType)
    )
    .sort((left, right) => {
      if (sort === "largest") return right.byte_size - left.byte_size;
      if (sort === "smallest") return left.byte_size - right.byte_size;
      if (sort === "type")
        return (
          sourceType(left.original_name).localeCompare(
            sourceType(right.original_name)
          ) || left.original_name.localeCompare(right.original_name)
        );
      return sort === "oldest"
        ? left.created_at.localeCompare(right.created_at)
        : right.created_at.localeCompare(left.created_at);
    });
  const lastPage = Math.max(0, Math.ceil(matches.length / 8) - 1);
  const currentPage = Math.min(page, lastPage);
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
    const { error: processError } = await tryCatch(
      clientRequest(`/api/bots/${botId}/documents/${id}/process`, "POST")
    );
    setBusy(null);
    router.refresh();
    if (processError) toast.error(processError.message);
    else toast.success("Source ready for questions.", { duration: 3000 });
  }

  async function upload(selected: File[]) {
    const file = selected[0];
    if (!file) return;
    setPending(true);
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
    if (uploadError) toast.error(uploadError.message);
    else toast.success("Source ready for questions.", { duration: 3000 });
  }

  async function remove(id: string) {
    setBusy(id);
    const { error: removeError } = await tryCatch(
      clientRequest(`/api/bots/${botId}/documents/${id}`, "DELETE")
    );
    setBusy(null);
    if (removeError) toast.error(removeError.message);
    else {
      toast.success("Source removed.", { duration: 3000 });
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
          onFileReject={(_file, message) => toast.error(message)}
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
      <section className="flex flex-col gap-3">
        <h2 className="font-heading font-semibold text-xl">Your sources</h2>
        <div className="flex flex-wrap gap-3">
          <InputGroup className="w-full sm:min-w-48 sm:flex-1">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Search sources"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              placeholder="Search sources…"
              value={search}
            />
          </InputGroup>
          <SourceSelect
            items={[
              { value: "all", label: "All types" },
              { value: "PDF", label: "PDF" },
              { value: "TXT", label: "Text" },
              { value: "Markdown", label: "Markdown" },
            ]}
            label="Document type"
            onChange={(value) => {
              setDocumentType(value);
              setPage(0);
            }}
            value={documentType}
          />
          <SourceSelect
            items={[
              { value: "newest", label: "Newest first" },
              { value: "oldest", label: "Oldest first" },
              { value: "largest", label: "Largest first" },
              { value: "smallest", label: "Smallest first" },
              { value: "type", label: "Document type" },
            ]}
            label="Sort sources"
            onChange={(value) => {
              setSort(value);
              setPage(0);
            }}
            value={sort}
          />
        </div>
        {documents.length ? (
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {matches
              .slice(currentPage * 8, currentPage * 8 + 8)
              .map((document) => (
                <li key={document.id}>
                  <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <FileTextIcon className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-sm">
                          {document.original_name}
                        </p>
                        <p className="mt-1 text-muted-foreground text-xs">
                          {sourceType(document.original_name)} ·{" "}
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
                              “{document.original_name}” and its indexed
                              knowledge will be removed. You can upload it again
                              later.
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
                  </div>
                </li>
              ))}
            {matches.length ? null : (
              <li className="flex flex-col items-center gap-3 p-8">
                <p className="text-muted-foreground text-sm">
                  No sources match these filters.
                </p>
                <Button
                  onClick={() => {
                    setSearch("");
                    setDocumentType("all");
                    setPage(0);
                  }}
                  size="sm"
                  variant="outline"
                >
                  Clear filters
                </Button>
              </li>
            )}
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
        {lastPage > 0 ? (
          <div className="flex items-center justify-end gap-3">
            <p className="text-muted-foreground text-xs">
              Page {currentPage + 1} of {lastPage + 1}
            </p>
            <Button
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
              size="sm"
              variant="outline"
            >
              Previous
            </Button>
            <Button
              disabled={currentPage === lastPage}
              onClick={() => setPage(currentPage + 1)}
              size="sm"
              variant="outline"
            >
              Next
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function sourceType(name: string) {
  const extension = name.split(".").at(-1)?.toLowerCase();

  if (extension === "pdf") return "PDF";
  if (extension === "md" || extension === "markdown") return "Markdown";

  return "TXT";
}

function SourceSelect({
  label,
  items,
  onChange,
  value,
}: {
  label: string;
  items: { label: string; value: string }[];
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <Select
      items={items}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
      value={value}
    >
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectPopup>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}
