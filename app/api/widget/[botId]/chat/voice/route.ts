import { apiResponse, requireMutation } from "~/lib/api";
import { getPublishedBot } from "~/lib/bots/published";
import { voiceQuestion } from "~/lib/chat/voice";
export const maxDuration = 30;
export function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { supabase } = await getPublishedBot(botId);
    return voiceQuestion(request, supabase, botId);
  });
}
