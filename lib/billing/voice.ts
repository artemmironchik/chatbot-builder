import "server-only";

import { ApiError } from "~/lib/api";
import type { createClient } from "~/lib/supabase/server";

export async function getBotVoiceEnabled(
  supabase: Awaited<ReturnType<typeof createClient>>,
  botId: string
) {
  const { data, error } = await supabase.rpc("bot_voice_enabled", {
    p_bot_id: botId,
  });
  if (error) throw new ApiError("Unable to load assistant capabilities.", 503);
  return data === true;
}
