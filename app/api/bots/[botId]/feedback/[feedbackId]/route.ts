import { z } from "zod";

import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";
export function PATCH(
  request: Request,
  { params }: { params: Promise<{ botId: string; feedbackId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId, feedbackId } = await params;
    if (!z.uuid().safeParse(feedbackId).success)
      throw new ApiError("Feedback not found.", 404);
    const { supabase, ownerId } = await apiOwnedBot(botId);
    const parsed = z
      .object({ reviewed: z.boolean(), note: z.string().trim().max(500) })
      .safeParse(await request.json());
    if (!parsed.success)
      throw new ApiError("Keep your review note under 500 characters.");
    const { data, error } = await supabase
      .from("answer_feedback")
      .update({
        reviewed_at: parsed.data.reviewed ? new Date().toISOString() : null,
        review_note: parsed.data.note,
      })
      .eq("id", feedbackId)
      .eq("bot_id", botId)
      .eq("owner_id", ownerId)
      .select("id")
      .maybeSingle();
    if (error)
      throw new ApiError("Unable to save your review. Please try again.", 503);
    if (!data) throw new ApiError("Feedback not found.", 404);
    invalidateWorkspace();
    return { success: true };
  });
}
