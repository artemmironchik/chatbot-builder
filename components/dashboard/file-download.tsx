"use client";

import { DownloadIcon, LoaderCircleIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "~/ui/button";
import { toast } from "~/ui/toast-helpers";

import { tryCatch } from "~/utils/try-catch";

export function FileDownload({
  botId,
  documentId,
  name,
  disabled = false,
}: {
  botId: string;
  documentId: string;
  name: string;
  disabled?: boolean;
}) {
  const [pending, setPending] = useState(false);

  async function download() {
    setPending(true);
    const { error } = await tryCatch(
      (async () => {
        const response = await fetch(
          `/api/bots/${botId}/documents/${documentId}/preview?download=1`
        );
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Unable to download this file.");
        }
        const url = URL.createObjectURL(await response.blob());
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      })()
    );
    setPending(false);
    if (error) toast.error(error.message);
  }

  return (
    <Button
      aria-label={`Download ${name}`}
      disabled={disabled || pending}
      onClick={download}
      size="sm"
      variant="ghost"
    >
      {pending ? (
        <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
      ) : (
        <DownloadIcon aria-hidden="true" />
      )}
    </Button>
  );
}
