import "server-only";

import { isAIConfigured, transcribeVoice } from "~/lib/ai/google";
import { ApiError } from "~/lib/api";
import type { createClient } from "~/lib/supabase/server";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

import { tryCatch } from "~/utils/try-catch";
export async function voiceQuestion(
  request: Request,
  supabase: Awaited<ReturnType<typeof createClient>>,
  botId: string
) {
  if (Number(request.headers.get("content-length")) > 1_100_000)
    throw new ApiError("Record a shorter voice message.", 413);
  const form = await request.formData();
  const audio = form.get("audio");
  if (!(audio instanceof File && audio.size) || audio.size > 1_000_000)
    throw new ApiError("Record a voice message under 30 seconds.");
  const mime = audio.type.split(";")[0]!;
  if (
    ![
      "audio/webm",
      "audio/mp4",
      "audio/ogg",
      "audio/wav",
      "audio/mpeg",
    ].includes(mime)
  )
    throw new ApiError("This audio format is not supported.");
  if (!isAIConfigured())
    throw new ApiError("Voice input is temporarily unavailable.", 503);
  const { data: allowed, error } = await supabase.rpc("consume_bot_voice", {
    p_bot_id: botId,
  });
  if (error?.code === "42501")
    throw new ApiError("Voice input is available on Starter and Pro.", 403);
  if (error || !allowed)
    throw new ApiError(
      "This assistant has reached its voice and question limit.",
      429
    );
  invalidateWorkspace();
  const result = await tryCatch(
    transcribeVoice(
      new Uint8Array(await audio.arrayBuffer()),
      mime,
      request.signal
    )
  );
  if (result.error)
    throw new ApiError(
      "We couldn’t transcribe that recording. Please try again.",
      503
    );
  if (!result.data || result.data.length > 1000)
    throw new ApiError(
      "We couldn’t find a short, clear question. Please try again."
    );
  return { text: result.data };
}
