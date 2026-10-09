import { z } from "zod";

import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";
export function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { supabase, ownerId } = await apiOwnedBot(botId);
    const parsed = z
      .object({ published: z.boolean() })
      .safeParse(await request.json());
    if (!parsed.success)
      throw new ApiError("Choose whether to publish your chatbot.");
    if (parsed.data.published) {
      const { count, error } = await supabase
        .from("documents")
        .select("id", { count: "exact", head: true })
        .eq("bot_id", botId)
        .eq("owner_id", ownerId)
        .eq("status", "ready");
      if (error) throw new ApiError("Unable to check knowledge sources.", 503);
      if (!count)
        throw new ApiError("Add a ready knowledge source before publishing.");
    }
    const { error } = await supabase
      .from("bots")
      .update({ is_public: parsed.data.published })
      .eq("id", botId)
      .eq("owner_id", ownerId);
    if (error)
      throw new ApiError("Unable to update publishing. Please try again.", 503);
    invalidateWorkspace();
    return { published: parsed.data.published };
  });
}
