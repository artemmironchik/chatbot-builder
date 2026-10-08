import "server-only";
import { z } from "zod";

import { ApiError } from "~/lib/api";
import { createPublicClient } from "~/lib/supabase/public";
export async function getPublishedBot(botId: string) {
  if (!z.uuid().safeParse(botId).success)
    throw new ApiError("Chatbot not available.", 404);
  const supabase = createPublicClient();
  const { data: bot, error } = await supabase
    .from("bots")
    .select("id,name,greeting,theme_color,suggested_questions")
    .eq("id", botId)
    .eq("is_public", true)
    .maybeSingle();
  if (error) throw new ApiError("Unable to load assistant.", 503);
  if (!bot) throw new ApiError("Chatbot not available.", 404);
  return { supabase, bot };
}
