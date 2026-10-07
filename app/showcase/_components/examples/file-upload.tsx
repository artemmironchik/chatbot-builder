"use client";

import { XIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadDropzoneContent,
  FileUploadDropzoneDescription,
  FileUploadDropzoneIcon,
  FileUploadDropzoneMessage,
  FileUploadDropzoneTitle,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadItemProgress,
  FileUploadList,
  FileUploadTrigger,
  useFileUpload,
} from "~/ui/file-upload";

function UploadedFileList() {
  const files = useFileUpload((state) => Array.from(state.files.keys()));
  return (
    <FileUploadList>
      {files.map((file) => (
        <FileUploadItem key={file.name} value={file}>
          <FileUploadItemPreview />
          <FileUploadItemMetadata />
          <FileUploadItemDelete
            render={(props) => (
              <Button size="sm" variant="ghost" {...props}>
                <XIcon />
              </Button>
            )}
          />
        </FileUploadItem>
      ))}
    </FileUploadList>
  );
}

function BasicUpload() {
  return (
    <FileUpload maxFiles={2} maxSize={5} multiple>
      <FileUploadDropzone>
        <FileUploadDropzoneContent>
          <FileUploadDropzoneIcon />
          <FileUploadDropzoneTitle>
            Drag & drop files here
          </FileUploadDropzoneTitle>
          <FileUploadDropzoneDescription>
            Or click to browse (max 2 files, up to 5MB each)
          </FileUploadDropzoneDescription>
        </FileUploadDropzoneContent>
        <FileUploadDropzoneMessage />
        <FileUploadTrigger
          render={(props) => (
            <Button size="sm" variant="outline" {...props}>
              Browse files
            </Button>
          )}
        />
      </FileUploadDropzone>
      <UploadedFileList />
    </FileUpload>
  );
}

function ValidationUpload() {
  return (
    <FileUpload accept="image/*" maxFiles={2} maxSize={2} multiple>
      <FileUploadDropzone>
        <FileUploadDropzoneContent>
          <FileUploadDropzoneIcon />
          <FileUploadDropzoneTitle>
            Images only, max 2MB
          </FileUploadDropzoneTitle>
          <FileUploadDropzoneDescription>
            PNG, JPG, GIF up to 2MB
          </FileUploadDropzoneDescription>
        </FileUploadDropzoneContent>
        <FileUploadDropzoneMessage />
        <FileUploadTrigger
          render={(props) => (
            <Button size="sm" variant="outline" {...props}>
              Browse images
            </Button>
          )}
        />
      </FileUploadDropzone>
      <UploadedFileList />
    </FileUpload>
  );
}

async function simulateUpload(
  files: File[],
  {
    onProgress,
    onSuccess,
    onError,
  }: {
    onProgress: (file: File, progress: number) => void;
    onSuccess: (file: File) => void;
    onError: (file: File, error: Error) => void;
  }
) {
  await Promise.all(
    files.map(async (file) => {
      try {
        const totalChunks = 10;
        for (let i = 0; i < totalChunks; i++) {
          await new Promise<void>((resolve) =>
            setTimeout(resolve, Math.random() * 200 + 100)
          );
          onProgress(file, ((i + 1) / totalChunks) * 100);
        }
        await new Promise<void>((resolve) => setTimeout(resolve, 500));
        onSuccess(file);
      } catch (error) {
        onError(
          file,
          error instanceof Error ? error : new Error("Upload failed")
        );
      }
    })
  );
}

function CircularFileList() {
  const files = useFileUpload((state) => Array.from(state.files.keys()));
  return (
    <FileUploadList orientation="horizontal">
      {files.map((file) => (
        <FileUploadItem className="p-0" key={file.name} value={file}>
          <FileUploadItemPreview className="size-20 [&>svg]:size-12">
            <FileUploadItemProgress size={40} variant="circular" />
          </FileUploadItemPreview>
          <FileUploadItemMetadata className="sr-only" />
          <FileUploadItemDelete
            render={(props) => (
              <Button
                className="absolute -top-1 -right-1 rounded-full bg-background"
                size="xs"
                variant="destructive-outline"
                {...props}
              >
                <XIcon />
              </Button>
            )}
          />
        </FileUploadItem>
      ))}
    </FileUploadList>
  );
}

function CircularProgressUpload() {
  return (
    <FileUpload maxFiles={10} maxSize={5} multiple onUpload={simulateUpload}>
      <FileUploadDropzone>
        <FileUploadDropzoneContent>
          <FileUploadDropzoneIcon />
          <FileUploadDropzoneTitle>
            Drag & drop files here
          </FileUploadDropzoneTitle>
          <FileUploadDropzoneDescription>
            Or click to browse (max 10 files, up to 5MB each)
          </FileUploadDropzoneDescription>
        </FileUploadDropzoneContent>
        <FileUploadDropzoneMessage />
        <FileUploadTrigger
          render={(props) => (
            <Button size="sm" variant="outline" {...props}>
              Browse files
            </Button>
          )}
        />
      </FileUploadDropzone>
      <CircularFileList />
    </FileUpload>
  );
}

function ToastUpload() {
  return (
    <FileUpload accept="image/*" maxFiles={2} maxSize={2} multiple>
      <FileUploadDropzone>
        <FileUploadDropzoneContent>
          <FileUploadDropzoneIcon />
          <FileUploadDropzoneTitle>
            Images only, max 2MB
          </FileUploadDropzoneTitle>
          <FileUploadDropzoneDescription>
            Drop a rejected file — reason fires as a toast
          </FileUploadDropzoneDescription>
        </FileUploadDropzoneContent>
        <FileUploadDropzoneMessage variant="toast" />
        <FileUploadTrigger
          render={(props) => (
            <Button size="sm" variant="outline" {...props}>
              Browse images
            </Button>
          )}
        />
      </FileUploadDropzone>
      <UploadedFileList />
    </FileUpload>
  );
}

export function FileUploadSection() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Variant title="Default">
        <BasicUpload />
      </Variant>
      <Variant title="Image validation">
        <ValidationUpload />
      </Variant>
      <Variant title="Circular progress">
        <CircularProgressUpload />
      </Variant>
      <Variant title="Toast rejection">
        <ToastUpload />
      </Variant>
    </div>
  );
}
