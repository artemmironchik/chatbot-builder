import { apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import { saveFeedback } from "~/lib/chat/feedback";
export function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { supabase } = await apiOwnedBot(botId);
    return saveFeedback(request, supabase, botId);
  });
}
