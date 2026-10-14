import { z } from "zod";

import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import {
  downloadSelectedDriveFile,
  getGoogleDriveAccessToken,
  getSelectedDriveFile,
} from "~/lib/integrations/google-drive";
import { fileMime, MAX_FILE_BYTES } from "~/lib/knowledge/files";
import { processDocument } from "~/lib/knowledge/processing";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

import logger from "~/utils/logger";
import { tryCatch } from "~/utils/try-catch";

export const maxDuration = 60;

const schema = z.object({ fileId: z.string().trim().min(1).max(256) });
const GOOGLE_DOC = "application/vnd.google-apps.document";
const WORD_DOCUMENT =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function supportedName(name: string, mimeType: string) {
  const isWordDocument =
    mimeType === WORD_DOCUMENT ||
    (mimeType === GOOGLE_DOC && name.toLowerCase().endsWith(".docx"));
  const safeName = Array.from(name.trim(), (character) =>
    character === "/" ||
    character === "\\" ||
    (character.codePointAt(0) ?? 0) < 32
      ? "_"
      : character
  ).join("");
  const extension =
    mimeType === "application/pdf"
      ? ".pdf"
      : mimeType === "text/markdown"
        ? ".md"
        : isWordDocument
          ? ".docx"
          : ".txt";
  return `${safeName.replace(/\.[^.]+$/, "")}${extension}`;
}

export function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { supabase, bot, ownerId } = await apiOwnedBot(botId);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) throw new ApiError("Choose one Google Drive file.");

    const { count, error: duplicateError } = await supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .eq("bot_id", botId)
      .eq("external_file_id", parsed.data.fileId);
    if (duplicateError)
      throw new ApiError("Unable to check imported files. Please retry.", 503);
    if (count)
      throw new ApiError(
        "This Google Drive file is already in this chatbot.",
        409
      );

    const accessToken = await getGoogleDriveAccessToken(supabase, ownerId);
    const driveFile = await getSelectedDriveFile(
      accessToken,
      parsed.data.fileId
    );
    if (driveFile.trashed)
      throw new ApiError("This Google Drive file is in the trash.", 422);
    if (
      ![
        GOOGLE_DOC,
        "application/pdf",
        "text/plain",
        "text/markdown",
        WORD_DOCUMENT,
      ].includes(driveFile.mimeType)
    )
      throw new ApiError("Choose a PDF, DOCX, TXT, or Google Docs file.");
    const name = supportedName(driveFile.name, driveFile.mimeType);
    const mime = fileMime(name);
    if (driveFile.mimeType === "application/pdf" && mime !== "application/pdf")
      throw new ApiError("Choose a PDF, DOCX, TXT, or Google Docs file.");
    if (driveFile.size && Number(driveFile.size) > MAX_FILE_BYTES)
      throw new ApiError("Choose a Google Drive file up to 3 MB.");

    const bytes = await downloadSelectedDriveFile(accessToken, driveFile);
    if (bytes.byteLength === 0)
      throw new ApiError("This Google Drive file is empty.");
    const id = crypto.randomUUID();
    const path = `${ownerId}/${botId}/${id}`;
    const { data: document, error: insertError } = await supabase
      .from("documents")
      .insert({
        id,
        bot_id: bot.id,
        owner_id: ownerId,
        original_name: name.slice(0, 180),
        mime_type: mime,
        byte_size: bytes.byteLength,
        storage_path: path,
        source_provider: "google_drive",
        external_file_id: driveFile.id,
        status: "queued",
        chunk_count: 0,
        processing_error: null,
      })
      .select("*")
      .single();
    if (insertError || !document)
      throw new ApiError(
        insertError?.code === "P0001"
          ? "Your plan has reached its knowledge file limit. Upgrade to add more."
          : insertError?.code === "23505"
            ? "This Google Drive file is already in this chatbot."
            : "Unable to prepare this source. Please retry.",
        insertError?.code === "P0001" || insertError?.code === "23505"
          ? 409
          : 503
      );

    const { error: storageError } = await supabase.storage
      .from("knowledge")
      .upload(path, new Blob([bytes], { type: mime }), {
        contentType: mime,
        upsert: false,
      });
    if (storageError) {
      await supabase
        .from("documents")
        .delete()
        .eq("id", id)
        .eq("owner_id", ownerId);
      throw new ApiError("Unable to import that file. Please retry.", 503);
    }

    const { data: claimed, error: claimError } = await supabase
      .from("documents")
      .update({
        status: "processing",
        processing_started_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("owner_id", ownerId)
      .eq("status", "queued")
      .select("*")
      .single();
    if (claimError || !claimed)
      throw new ApiError(
        "The source was imported but could not be processed.",
        503
      );

    const { error: processingError } = await tryCatch(
      processDocument(supabase, claimed)
    );
    if (processingError) {
      logger.error("Google Drive document processing failed", {
        name:
          processingError instanceof Error
            ? processingError.name
            : "UnknownError",
      });
      await supabase
        .from("documents")
        .update({
          status: "failed",
          processing_error: "We couldn’t process this file. Please retry.",
        })
        .eq("id", id)
        .eq("owner_id", ownerId);
      invalidateWorkspace();
      throw new ApiError("We couldn’t process this file. Please retry.", 503);
    }

    invalidateWorkspace();
    return { success: true, id, name };
  });
}
