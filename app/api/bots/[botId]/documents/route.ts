import { z } from "zod";

import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import { fileMime, MAX_FILE_BYTES } from "~/lib/knowledge/files";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

const schema = z.object({
  name: z.string().trim().min(1).max(180),
  size: z.number().int().min(1).max(MAX_FILE_BYTES),
});
export function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { supabase, ownerId } = await apiOwnedBot(botId);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success)
      throw new ApiError("Choose a supported file up to 3 MB.");
    const { name, size } = parsed.data;
    const mime = fileMime(name);
    const id = crypto.randomUUID();
    const path = `${ownerId}/${botId}/${id}`;
    const { error } = await supabase.from("documents").insert({
      id,
      bot_id: botId,
      owner_id: ownerId,
      original_name: name,
      mime_type: mime,
      byte_size: size,
      storage_path: path,
      status: "queued",
      chunk_count: 0,
      processing_error: null,
    });
    if (error)
      throw new ApiError(
        error.code === "P0001"
          ? "Your plan has reached its knowledge file limit. Upgrade to add more."
          : "Unable to prepare the upload. Please try again.",
        error.code === "P0001" ? 409 : 503
      );
    invalidateWorkspace();
    return { id, path, mime };
  });
}
