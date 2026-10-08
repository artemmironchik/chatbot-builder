import { z } from "zod";

import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";

import logger from "~/utils/logger";

const settingsSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(240),
  greeting: z.string().trim().min(1).max(240),
  instructions: z.string().trim().max(1000),
  suggested_questions: z
    .array(z.string().trim().min(1).max(120))
    .max(3)
    .optional(),
  theme_color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});
export function PATCH(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { supabase, ownerId } = await apiOwnedBot(botId);
    const parsed = settingsSchema.safeParse(await request.json());
    if (!parsed.success)
      throw new ApiError(
        "Check your settings. Use up to 3 suggested questions, each at most 120 characters."
      );
    const { error } = await supabase
      .from("bots")
      .update(parsed.data)
      .eq("id", botId)
      .eq("owner_id", ownerId);
    if (error) {
      logger.error("Bot settings update failed", { code: error.code });
      throw new ApiError("Unable to save settings. Please try again.", 503);
    }
    return { success: true };
  });
}
