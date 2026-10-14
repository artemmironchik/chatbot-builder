import "server-only";

import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";

import { embedKnowledgeChunks } from "~/lib/ai/google";
import { ApiError } from "~/lib/api";
import { MAX_FILE_BYTES } from "~/lib/knowledge/files";
import type { createClient } from "~/lib/supabase/server";

import type { DocumentRow } from "~/types/database";

import { tryCatch } from "~/utils/try-catch";

const MAX_TEXT_LENGTH = 50_000;
export async function readKnowledgeText(file: Blob, mime: string) {
  if (file.size > MAX_FILE_BYTES)
    throw new ApiError("Files must be 3 MB or smaller.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  let text: string;
  if (mime === "application/pdf") {
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-")
      throw new ApiError("This file is not a valid PDF.");
    const pdf = await getDocumentProxy(bytes);
    if (pdf.numPages > 30) {
      await pdf.loadingTask.destroy();
      throw new ApiError("Choose a PDF with 30 pages or fewer.");
    }
    const result = await extractText(pdf, { mergePages: true }).finally(() =>
      pdf.loadingTask.destroy()
    );
    text = result.text;
  } else if (
    mime ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b)
      throw new ApiError("This file is not a valid Word document.");
    const result = await tryCatch(
      mammoth.extractRawText({ buffer: Buffer.from(bytes) })
    );
    if (result.error)
      throw new ApiError("This file is not a valid Word document.");
    text = result.data.value;
  } else {
    if (bytes.includes(0))
      throw new ApiError("Choose a plain text or Markdown file.");
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  }
  return text;
}
async function extractKnowledge(file: Blob, mime: string) {
  const text = (await readKnowledgeText(file, mime))
    .replace(/\s+/g, " ")
    .trim();
  if (!text)
    throw new ApiError(
      "No readable text found. Scanned PDFs need a text layer."
    );
  if (text.length > MAX_TEXT_LENGTH)
    throw new ApiError(
      "This document has too much text. Split it into smaller files."
    );
  const chunks: string[] = [];
  for (let start = 0; start < text.length; start += 1000)
    chunks.push(text.slice(start, start + 1200));
  return chunks;
}
export async function processDocument(
  supabase: Awaited<ReturnType<typeof createClient>>,
  document: DocumentRow
) {
  const { data: file, error: downloadError } = await supabase.storage
    .from("knowledge")
    .download(document.storage_path);
  if (downloadError || !file)
    throw new ApiError(
      "We couldn’t read this upload. Remove it and upload it again."
    );
  const chunks = await extractKnowledge(file, document.mime_type);
  const embeddings = await embedKnowledgeChunks(chunks, document.original_name);
  if (
    embeddings.length !== chunks.length ||
    embeddings.some((embedding) => embedding.length !== 1536)
  )
    throw new ApiError(
      "The assistant couldn’t process this file. Please retry.",
      503
    );
  const { error: clearError } = await supabase
    .from("knowledge_chunks")
    .delete()
    .eq("document_id", document.id)
    .eq("owner_id", document.owner_id);
  if (clearError) throw new ApiError("Unable to update this source.", 503);
  const { error: insertError } = await supabase.from("knowledge_chunks").insert(
    chunks.map((content, index) => ({
      bot_id: document.bot_id,
      document_id: document.id,
      owner_id: document.owner_id,
      chunk_index: index,
      content,
      embedding: embeddings[index]!,
    }))
  );
  if (insertError)
    throw new ApiError("Unable to save this source. Please retry.", 503);
  const { error: readyError } = await supabase
    .from("documents")
    .update({
      status: "ready",
      chunk_count: chunks.length,
      processing_error: null,
    })
    .eq("id", document.id)
    .eq("owner_id", document.owner_id);
  if (readyError)
    throw new ApiError("Unable to finish processing. Please retry.", 503);
}
