"use client";

import { useEffect, useRef, useState } from "react";

import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { Alert } from "~/ui/alert";

export function DocxDocumentPreview({ data }: { data: ArrayBuffer }) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const styleRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const body = bodyRef.current;
    const styles = styleRef.current;
    if (!(body && styles)) return;
    let cancelled = false;
    setLoading(true);
    setError(false);
    import("docx-preview")
      .then(({ renderAsync }) =>
        renderAsync(data, body, styles, {
          renderAltChunks: false,
          renderComments: false,
          renderChanges: false,
        })
      )
      .then(() => {
        if (!cancelled) setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoading(false);
          setError(true);
        }
      });
    return () => {
      cancelled = true;
      body.replaceChildren();
      styles.replaceChildren();
    };
  }, [data]);

  return (
    <div className="relative min-h-full overflow-auto rounded-md bg-muted p-4">
      {loading ? <WorkspaceLoading label="Rendering Word document…" /> : null}
      {error ? (
        <Alert className="mb-4" variant="error">
          Unable to render this Word document preview.
        </Alert>
      ) : null}
      <div ref={styleRef} />
      <div ref={bodyRef} />
    </div>
  );
}
