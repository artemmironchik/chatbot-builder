"use client";

import { useEffect, useState } from "react";

export function PdfDocumentPreview({ data }: { data: ArrayBuffer }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(
      new Blob([data], { type: "application/pdf" })
    );
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [data]);

  if (!url) return null;

  return (
    <iframe
      className="h-full min-h-150 w-full rounded-md bg-muted"
      src={url}
      title="PDF document preview"
    />
  );
}
