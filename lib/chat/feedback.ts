import "server-only";

import { z } from "zod";

import { ApiError } from "~/lib/api";
import type { createClient } from "~/lib/supabase/server";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

const feedbackSchema = z.object({
  id: z.uuid(),
  question: z.string().trim().min(1).max(1000),
  answer: z.string().trim().min(1).max(6000),
  helpful: z.boolean(),
});
export async function saveFeedback(
  request: Request,
  supabase: Awaited<ReturnType<typeof createClient>>,
  botId: string
) {
  const parsed = feedbackSchema.safeParse(await request.json());
  if (!parsed.success) throw new ApiError("Unable to rate this answer.");
  const { data, error } = await supabase.rpc("rate_bot_answer", {
    p_bot_id: botId,
    p_id: parsed.data.id,
    p_question: parsed.data.question,
    p_answer: parsed.data.answer,
    p_helpful: parsed.data.helpful,
  });
  if (error || !data)
    throw new ApiError("Unable to save your rating. Please try again.", 503);
  invalidateWorkspace();
  return { success: true };
}
