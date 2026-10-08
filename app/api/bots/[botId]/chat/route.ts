import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import { answerQuestion, questionSchema } from "~/lib/chat/answer";
export const maxDuration = 60;
export function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { supabase, bot } = await apiOwnedBot(botId);
    const parsed = questionSchema.safeParse(await request.json());
    if (!parsed.success)
      throw new ApiError("Enter a question with 1,000 characters or fewer.");
    return answerQuestion(
      supabase,
      bot,
      parsed.data.question,
      request.signal,
      parsed.data.history
    );
  });
}
