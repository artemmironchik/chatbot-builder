import { z } from "zod";

import { isAIConfigured } from "~/lib/ai/google";
import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import { processDocument } from "~/lib/knowledge/processing";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

import { tryCatch } from "~/utils/try-catch";
export const maxDuration = 60;
export function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string; documentId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId, documentId } = await params;
    if (!z.uuid().safeParse(documentId).success)
      throw new ApiError("Source not found.", 404);
    const { supabase, ownerId } = await apiOwnedBot(botId);
    if (!isAIConfigured())
      throw new ApiError(
        "The assistant is temporarily unavailable. Please try again later.",
        503
      );
    const staleBefore = new Date(Date.now() - 120_000).toISOString();
    const { data: document, error: claimError } = await supabase
      .from("documents")
      .update({
        status: "processing",
        processing_error: null,
        processing_started_at: new Date().toISOString(),
      })
      .eq("id", documentId)
      .eq("bot_id", botId)
      .eq("owner_id", ownerId)
      .or(
        `status.in.(queued,failed),and(status.eq.processing,processing_started_at.lt.${staleBefore})`
      )
      .select("*")
      .maybeSingle();
    if (claimError)
      throw new ApiError("Unable to start processing. Please retry.", 503);
    if (!document)
      throw new ApiError("This source is already processing or ready.", 409);
    invalidateWorkspace();
    const { error } = await tryCatch(processDocument(supabase, document));
    if (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "We couldn’t process this file. Please retry in a moment.";
      await supabase
        .from("documents")
        .update({ status: "failed", processing_error: message })
        .eq("id", documentId)
        .eq("owner_id", ownerId);
      invalidateWorkspace();
      throw new ApiError(
        message,
        error instanceof ApiError ? error.status : 503
      );
    }
    invalidateWorkspace();
    return { success: true };
  });
}
