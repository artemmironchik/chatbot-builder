import { revalidatePath } from "next/cache";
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
    revalidatePath("/dashboard", "layout");
    revalidatePath(`/widget/${botId}`);
    return { success: true };
  });
}

export function DELETE(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { supabase } = await apiOwnedBot(botId, { allowDeleting: true });
    const parsed = z
      .object({ name: z.string().min(2).max(60) })
      .safeParse(await request.json());
    if (!parsed.success)
      throw new ApiError("Type the exact chatbot name to confirm deletion.");

    const { data: paths, error: prepareError } = await supabase.rpc(
      "prepare_bot_deletion",
      { p_bot_id: botId, p_name: parsed.data.name }
    );
    if (prepareError) {
      if (["22023", "55000", "42501"].includes(prepareError.code))
        throw new ApiError(
          prepareError.message,
          prepareError.code === "55000" ? 409 : 400
        );
      logger.error("Chatbot deletion preparation failed", {
        code: prepareError.code,
      });
      throw new ApiError("Unable to start deletion. Please try again.", 503);
    }

    // Preparing deletion already unpublishes the bot, even if cleanup later fails.
    revalidatePath("/dashboard", "layout");
    revalidatePath(`/widget/${botId}`);
    if (paths?.length) {
      const { error: storageError } = await supabase.storage
        .from("knowledge")
        .remove(paths);
      if (storageError) {
        logger.error("Chatbot file cleanup failed", {
          code: storageError.name,
        });
        throw new ApiError(
          "File cleanup did not finish. Your chatbot is unpublished; retry deleting it to finish.",
          503
        );
      }
    }
    const { data: deleted, error: deleteError } = await supabase.rpc(
      "finish_bot_deletion",
      { p_bot_id: botId }
    );
    if (deleteError || !deleted) {
      logger.error("Chatbot deletion finalization failed", {
        code: deleteError?.code,
      });
      throw new ApiError(
        "Deletion did not finish. Retry to remove the remaining chatbot data.",
        503
      );
    }
    revalidatePath("/dashboard", "layout");
    revalidatePath(`/widget/${botId}`);
    return { success: true };
  });
}
