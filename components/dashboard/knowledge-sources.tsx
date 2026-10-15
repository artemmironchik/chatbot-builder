"use client";
import {
  FileBadgeIcon,
  FileCode2Icon,
  FileTextIcon,
  FileType2Icon,
  HardDriveIcon,
  LoaderCircleIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";

import { FileDownload } from "~/components/dashboard/file-download";
import { FilePreview } from "~/components/dashboard/file-preview";
import { UploadProgress } from "~/components/dashboard/upload-progress";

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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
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
import { toast } from "~/ui/toast-helpers";

import { clientRequest } from "~/lib/client-request";
import { createClient } from "~/lib/supabase/client";

import type { DocumentRow } from "~/types/database";

import { formatBytes } from "~/utils/files";
import { tryCatch } from "~/utils/try-catch";

type Source = Pick<
  DocumentRow,
  | "id"
  | "original_name"
  | "mime_type"
  | "status"
  | "byte_size"
  | "created_at"
  | "chunk_count"
  | "processing_error"
  | "processing_started_at"
  | "source_provider"
>;

type PickerDocument = { id?: string; name?: string };
type PickerData = { action?: string; docs?: PickerDocument[] };
type PickerView = { setMimeTypes: (types: string) => void };
type PickerBuilder = {
  addView: (view: PickerView) => PickerBuilder;
  setOAuthToken: (token: string) => PickerBuilder;
  setDeveloperKey: (key: string) => PickerBuilder;
  setAppId: (appId: string) => PickerBuilder;
  setCallback: (callback: (data: PickerData) => void) => PickerBuilder;
  build: () => { setVisible: (visible: boolean) => void };
};
type GooglePickerWindow = Window & {
  gapi?: {
    load: (name: string, options: { callback: () => void }) => void;
  };
  google?: {
    picker: {
      ViewId: { DOCS: string };
      Action: { PICKED: string };
      DocsView: new (viewId: string) => PickerView;
      PickerBuilder: new () => PickerBuilder;
    };
  };
};

export function KnowledgeSources({
  botId,
  documents,
  fileLimit,
  accountFileCount,
  googleDriveConnected,
  googleDriveConfigured,
}: {
  botId: string;
  documents: Source[];
  fileLimit: number;
  accountFileCount: number;
  googleDriveConnected: boolean;
  googleDriveConfigured: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [activeUpload, setActiveUpload] = useState<{
    id: string | null;
    file: File;
    phase: string;
  } | null>(null);
  const visibleDocuments: Source[] =
    activeUpload?.id &&
    !documents.some((document) => document.id === activeUpload.id)
      ? [
          {
            id: activeUpload.id,
            original_name: activeUpload.file.name,
            mime_type: sourceMimeType(activeUpload.file.name),
            byte_size: activeUpload.file.size,
            created_at: new Date().toISOString(),
            status: "queued",
            chunk_count: 0,
            processing_error: null,
            processing_started_at: null,
            source_provider: "upload",
          },
          ...documents,
        ]
      : documents;
  const [busy, setBusy] = useState<{
    id: string;
    action: "processing" | "removing";
  } | null>(null);
  const [search, setSearch] = useState("");
  const [documentType, setDocumentType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(0);
  const matches = visibleDocuments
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
  const [pickerReady, setPickerReady] = useState(false);
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveImportName, setDriveImportName] = useState<string | null>(null);
  const hasProcessing =
    pending || documents.some((document) => document.status === "processing");

  useEffect(() => {
    if (!hasProcessing) return;
    const interval = setInterval(() => {
      setNow(Date.now());
      router.refresh();
    }, 5000);
    return () => clearInterval(interval);
  }, [hasProcessing, router]);

  async function process(id: string) {
    setBusy({ id, action: "processing" });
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
    setSearch("");
    setDocumentType("all");
    setSort("newest");
    setPage(0);
    setActiveUpload({ id: null, file, phase: "Preparing upload…" });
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
        setActiveUpload({ id: upload.id, file, phase: "Uploading file…" });
        router.refresh();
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
        setActiveUpload({
          id: upload.id,
          file,
          phase: "Reading and indexing…",
        });
        router.refresh();
        await clientRequest(
          `/api/bots/${botId}/documents/${upload.id}/process`,
          "POST"
        );
      })()
    );
    setPending(false);
    setActiveUpload(null);
    setFiles([]);
    router.refresh();
    if (uploadError) toast.error(uploadError.message);
    else toast.success("Source ready for questions.", { duration: 3000 });
  }

  async function importFromDrive() {
    if (!pickerReady || accountFileCount >= fileLimit) return;
    setDriveBusy(true);
    const { data: tokenData, error: tokenError } = await tryCatch(
      clientRequest<{
        accessToken: string;
        apiKey: string;
        appId: string;
      }>(`/api/bots/${botId}/google-drive/picker-token`, "GET")
    );
    if (tokenError || !tokenData) {
      setDriveBusy(false);
      toast.error(tokenError?.message ?? "Unable to open Google Drive.");
      return;
    }
    const browserWindow = window as GooglePickerWindow;
    if (!browserWindow.gapi) {
      setDriveBusy(false);
      toast.error("Google Drive picker is still loading. Please try again.");
      return;
    }
    browserWindow.gapi.load("picker", {
      callback: () => {
        const picker = browserWindow.google?.picker;
        if (!picker) {
          setDriveBusy(false);
          toast.error("Google Drive picker could not be loaded.");
          return;
        }
        const view = new picker.DocsView(picker.ViewId.DOCS);
        view.setMimeTypes(
          "application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown,application/vnd.google-apps.document"
        );
        new picker.PickerBuilder()
          .addView(view)
          .setOAuthToken(tokenData.accessToken)
          .setDeveloperKey(tokenData.apiKey)
          .setAppId(tokenData.appId)
          .setCallback(async (data) => {
            if (data.action === picker.Action.PICKED && data.docs?.[0]?.id) {
              const pickedFile = data.docs[0];
              setDriveImportName(
                pickedFile.name?.trim() || "Selected Google Drive file"
              );
              const { error: importError } = await tryCatch(
                clientRequest(`/api/bots/${botId}/documents/drive`, "POST", {
                  fileId: pickedFile.id,
                })
              );
              setDriveImportName(null);
              router.refresh();
              if (importError) toast.error(importError.message);
              else
                toast.success("Source ready for questions.", {
                  duration: 3000,
                });
            }
            setDriveBusy(false);
          })
          .build()
          .setVisible(true);
      },
    });
  }

  async function disconnectDrive() {
    setDriveBusy(true);
    const { error } = await tryCatch(
      clientRequest(`/api/bots/${botId}/google-drive`, "DELETE")
    );
    setDriveBusy(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Google Drive disconnected.", { duration: 3000 });
      router.refresh();
    }
  }

  async function remove(id: string) {
    setBusy({ id, action: "removing" });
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {accountFileCount} of {fileLimit} files used across all chatbots ·
          Originals stay private
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {googleDriveConfigured && googleDriveConnected ? (
            <>
              <Button
                disabled={
                  accountFileCount >= fileLimit || driveBusy || !pickerReady
                }
                onClick={importFromDrive}
                variant="outline"
              >
                {driveBusy ? (
                  <LoaderCircleIcon className="animate-spin" />
                ) : (
                  <HardDriveIcon />
                )}
                {driveImportName ? "Importing…" : "Choose from Drive"}
              </Button>
              <Button
                disabled={driveBusy}
                onClick={disconnectDrive}
                size="sm"
                variant="ghost"
              >
                Disconnect Drive
              </Button>
            </>
          ) : googleDriveConfigured ? (
            <Button
              render={
                <a
                  href={`/api/integrations/google-drive/connect?botId=${botId}`}
                />
              }
              variant="outline"
            >
              <HardDriveIcon />
              Connect Google Drive
            </Button>
          ) : null}
          <Dialog onOpenChange={setUploadOpen} open={uploadOpen}>
            <DialogTrigger
              render={
                <Button disabled={accountFileCount >= fileLimit && !pending} />
              }
            >
              <UploadIcon />
              {pending ? "View upload" : "Upload file"}
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add knowledge</DialogTitle>
                <DialogDescription>
                  Upload a PDF, DOCX, TXT, or Markdown file, up to 3 MB.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4 px-6 pb-6">
                {activeUpload ? (
                  <>
                    <UploadProgress
                      label={activeUpload.phase}
                      name={activeUpload.file.name}
                    />
                    <p className="text-muted-foreground text-sm">
                      You can close this window. Progress will stay visible in
                      your sources.
                    </p>
                  </>
                ) : (
                  <FileUpload
                    accept=".pdf,.docx,.txt,.md,.markdown"
                    disabled={accountFileCount >= fileLimit}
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
                          Drop a file here
                        </FileUploadDropzoneTitle>
                        <FileUploadDropzoneDescription>
                          PDF, DOCX, TXT, or Markdown · Up to 3 MB
                        </FileUploadDropzoneDescription>
                      </FileUploadDropzoneContent>
                      <FileUploadDropzoneMessage />
                      <FileUploadTrigger render={<Button variant="outline" />}>
                        Browse files
                      </FileUploadTrigger>
                    </FileUploadDropzone>
                  </FileUpload>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {googleDriveConfigured && googleDriveConnected ? (
        <p className="-mt-4 text-muted-foreground text-xs">
          Selected Drive files are copied into knowledge and use one file slot.
          Imports do not sync automatically.
        </p>
      ) : null}
      {googleDriveConfigured && googleDriveConnected ? (
        <Script
          onLoad={() => setPickerReady(true)}
          src="https://apis.google.com/js/api.js"
          strategy="afterInteractive"
        />
      ) : null}
      <section className="flex flex-col gap-3">
        <h2 className="font-heading font-semibold text-xl">
          Your sources ({visibleDocuments.length})
        </h2>
        <div className="flex items-center gap-3">
          <InputGroup className="min-w-0 flex-1">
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
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button className="shrink-0" variant="outline" />}
            >
              <SlidersHorizontalIcon />
              Filters
              {documentType !== "all" || sort !== "newest"
                ? ` (${Number(documentType !== "all") + Number(sort !== "newest")})`
                : ""}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Document type</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  onValueChange={(value) => {
                    setDocumentType(value);
                    setPage(0);
                  }}
                  value={documentType}
                >
                  {[
                    { value: "all", label: "All types" },
                    { value: "PDF", label: "PDF" },
                    { value: "TXT", label: "Text" },
                    { value: "Markdown", label: "Markdown" },
                  ].map((item) => (
                    <DropdownMenuRadioItem key={item.value} value={item.value}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  onValueChange={(value) => {
                    setSort(value);
                    setPage(0);
                  }}
                  value={sort}
                >
                  {[
                    { value: "newest", label: "Newest first" },
                    { value: "oldest", label: "Oldest first" },
                    { value: "largest", label: "Largest first" },
                    { value: "smallest", label: "Smallest first" },
                    { value: "type", label: "Document type" },
                  ].map((item) => (
                    <DropdownMenuRadioItem key={item.value} value={item.value}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {driveImportName ? (
          <UploadProgress
            label="Downloading and indexing from Google Drive…"
            name={driveImportName}
          />
        ) : null}
        {activeUpload && !activeUpload.id ? (
          <UploadProgress
            label={activeUpload.phase}
            name={activeUpload.file.name}
          />
        ) : null}
        {visibleDocuments.length ? (
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {matches
              .slice(currentPage * 8, currentPage * 8 + 8)
              .map((document) => (
                <li key={document.id}>
                  <div
                    aria-busy={
                      document.status === "processing" ||
                      activeUpload?.id === document.id
                    }
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <SourceFileIcon name={document.original_name} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-sm">
                          {document.original_name}
                        </p>
                        <p className="mt-1 text-muted-foreground text-xs">
                          {document.source_provider === "google_drive"
                            ? "Google Drive · "
                            : ""}
                          {sourceType(document.original_name)} ·{" "}
                          {formatBytes(document.byte_size)} ·{" "}
                          {document.created_at.slice(0, 10)}
                        </p>
                        {document.processing_error ? (
                          <p className="mt-2 text-destructive text-xs">
                            {document.processing_error}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:shrink-0 sm:justify-end">
                      {document.status === "processing" ||
                      activeUpload?.id === document.id ||
                      busy?.id === document.id ? (
                        <UploadProgress
                          compact
                          label={
                            activeUpload?.id === document.id
                              ? activeUpload.phase
                              : busy?.id === document.id &&
                                  busy.action === "removing"
                                ? "Removing…"
                                : "Processing…"
                          }
                        />
                      ) : (
                        <span className="rounded-full bg-muted px-2 py-1 text-muted-foreground text-xs">
                          {document.status === "ready"
                            ? `${document.chunk_count} sections ready`
                            : document.status === "queued"
                              ? "Awaiting processing"
                              : "Processing failed"}
                        </span>
                      )}
                      {activeUpload?.id !== document.id &&
                      (document.status === "queued" ||
                        document.status === "failed" ||
                        (document.status === "processing" &&
                          document.processing_started_at &&
                          now - Date.parse(document.processing_started_at) >
                            120_000)) ? (
                        <Button
                          disabled={busy !== null}
                          onClick={() => process(document.id)}
                          size="sm"
                          variant="outline"
                        >
                          {busy?.id === document.id ? (
                            <LoaderCircleIcon className="animate-spin" />
                          ) : null}
                          Retry processing
                        </Button>
                      ) : null}
                      <FileDownload
                        botId={botId}
                        disabled={
                          document.status === "queued" ||
                          activeUpload?.id === document.id ||
                          (busy?.id === document.id &&
                            busy.action === "removing")
                        }
                        documentId={document.id}
                        name={document.original_name}
                      />
                      <FilePreview
                        botId={botId}
                        disabled={
                          document.status === "queued" ||
                          activeUpload?.id === document.id ||
                          (busy?.id === document.id &&
                            busy.action === "removing")
                        }
                        documentId={document.id}
                        mimeType={document.mime_type}
                        name={document.original_name}
                      />
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button
                              aria-label={`Remove ${document.original_name}`}
                              disabled={
                                busy !== null ||
                                activeUpload?.id === document.id ||
                                document.status === "processing"
                              }
                              size="sm"
                              variant="ghost"
                            >
                              {busy?.id === document.id ? (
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
                              “{document.original_name}” and its stored copy
                              will be removed from knowledge. Its original Drive
                              file, if any, stays in Google Drive.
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
                    setSort("newest");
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
  if (extension === "docx") return "Word";
  if (extension === "md" || extension === "markdown") return "Markdown";

  return "TXT";
}

function SourceFileIcon({ name }: { name: string }) {
  const extension = name.split(".").at(-1)?.toLowerCase();

  if (extension === "pdf") {
    return (
      <FileBadgeIcon aria-hidden="true" className="size-5 text-destructive" />
    );
  }

  if (extension === "docx") {
    return <FileType2Icon aria-hidden="true" className="size-5 text-primary" />;
  }

  if (extension === "md" || extension === "markdown") {
    return <FileCode2Icon aria-hidden="true" className="size-5 text-info" />;
  }

  return (
    <FileTextIcon aria-hidden="true" className="size-5 text-muted-foreground" />
  );
}

function sourceMimeType(name: string) {
  const extension = name.split(".").at(-1)?.toLowerCase();

  if (extension === "pdf") return "application/pdf";
  if (extension === "docx")
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (extension === "md" || extension === "markdown") return "text/markdown";

  return "text/plain";
}
