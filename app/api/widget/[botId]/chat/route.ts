import { ApiError, apiResponse, requireMutation } from "~/lib/api";
import { getPublishedBot } from "~/lib/bots/published";
import { answerQuestion, questionSchema } from "~/lib/chat/answer";
export const maxDuration = 60;
export function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    requireMutation(request);
    const { botId } = await params;
    const { bot, supabase } = await getPublishedBot(botId);
    const parsed = questionSchema.safeParse(await request.json());
    if (!parsed.success)
      throw new ApiError("Enter a question with 1,000 characters or fewer.");
    return answerQuestion(
      supabase,
      { id: bot.id, instructions: "" },
      parsed.data.question,
      request.signal,
      parsed.data.history
    );
  });
}
