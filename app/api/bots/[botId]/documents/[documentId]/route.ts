import { z } from "zod";

import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";
export function DELETE(
  request: Request,
  { params }: { params: Promise<{ botId: string; documentId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId, documentId } = await params;
    if (!z.uuid().safeParse(documentId).success)
      throw new ApiError("Source not found.", 404);
    const { supabase, ownerId } = await apiOwnedBot(botId);
    const { data: document, error } = await supabase
      .from("documents")
      .select("storage_path,status")
      .eq("id", documentId)
      .eq("bot_id", botId)
      .eq("owner_id", ownerId)
      .maybeSingle();
    if (error || !document) throw new ApiError("Source not found.", 404);
    if (document.status === "processing")
      throw new ApiError(
        "This source is processing. Please wait before removing it.",
        409
      );
    const { error: storageError } = await supabase.storage
      .from("knowledge")
      .remove([document.storage_path]);
    if (storageError)
      throw new ApiError("Unable to remove this file. Please retry.", 503);
    const { error: deleteError } = await supabase
      .from("documents")
      .delete()
      .eq("id", documentId)
      .eq("bot_id", botId)
      .eq("owner_id", ownerId);
    if (deleteError)
      throw new ApiError("Unable to remove this source. Please retry.", 503);
    invalidateWorkspace();
    return { success: true };
  });
}
