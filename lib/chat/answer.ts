import "server-only";

import { z } from "zod";

import {
  embedQuestion,
  isAIConfigured,
  streamGroundedAnswer,
} from "~/lib/ai/google";
import { ApiError } from "~/lib/api";
import {
  type ConversationTurn,
  conversationTurnSchema,
} from "~/lib/chat/conversation";
import type { createClient } from "~/lib/supabase/server";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

import logger from "~/utils/logger";
import { tryCatch } from "~/utils/try-catch";

export const questionSchema = z.object({
  question: z.string().trim().min(1).max(1000),
  history: z.array(conversationTurnSchema).max(8).default([]),
});
export async function answerQuestion(
  supabase: Awaited<ReturnType<typeof createClient>>,
  bot: { id: string; instructions: string },
  question: string,
  signal: AbortSignal,
  history: ConversationTurn[] = []
) {
  if (!isAIConfigured())
    throw new ApiError(
      "The assistant is temporarily unavailable. Please try again later.",
      503
    );
  const { data: allowed, error: usageError } = await supabase.rpc(
    "consume_bot_question",
    { p_bot_id: bot.id }
  );
  if (usageError)
    throw new ApiError(
      "Unable to start this conversation. Please try again.",
      503
    );
  if (!allowed)
    throw new ApiError(
      "This assistant has reached its question limit for this month.",
      429
    );
  invalidateWorkspace();
  const result = await tryCatch(
    (async () => {
      const previousQuestions = history
        .filter((turn) => turn.role === "user")
        .slice(-2)
        .map((turn) => turn.content)
        .join("\n");
      const retrievalQuestion = previousQuestions
        ? `Earlier questions: ${previousQuestions}\nCurrent question: ${question}`
        : question;
      const embedding = await embedQuestion(retrievalQuestion);
      const { data, error } = await supabase.rpc("search_bot_knowledge", {
        p_bot_id: bot.id,
        p_query_embedding: embedding,
        p_match_count: 5,
      });
      if (error)
        throw new ApiError(
          "Unable to search knowledge. Please try again.",
          503
        );
      const sources = (data ?? []).filter(
        (source) => source.similarity >= 0.35
      );
      const encoder = new TextEncoder();
      const abort = new AbortController();
      const responseSignal = AbortSignal.any([signal, abort.signal]);
      const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
          const emit = (event: unknown) =>
            controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
          const outcome = await tryCatch(
            (async () => {
              let answer = "";
              const generation = streamGroundedAnswer({
                question,
                history,
                instructions: bot.instructions,
                signal: responseSignal,
                sources: sources.map((source) => ({
                  name: source.source_name,
                  content: source.content,
                })),
              });
              for await (const part of generation.fullStream) {
                if (responseSignal.aborted) return;
                if (part.type === "error") throw part.error;
                if (part.type === "text-delta") {
                  answer += part.text;
                  emit({ type: "delta", text: part.text });
                }
              }
              if (!answer.trim()) throw new Error("Empty assistant response");
              const cited = [...answer.matchAll(/\[(\d+)\]/g)].map(
                (match) => Number(match[1]) - 1
              );
              emit({
                type: "done",
                sources: sources.flatMap((source, index) =>
                  cited.includes(index)
                    ? [{ number: index + 1, name: source.source_name }]
                    : []
                ),
              });
            })()
          );
          if (responseSignal.aborted) return;
          if (outcome.error) {
            logger.error("Assistant stream failed", {
              name: outcome.error.name,
              status:
                "statusCode" in outcome.error
                  ? outcome.error.statusCode
                  : undefined,
            });
            emit({
              type: "error",
              message: "The answer was interrupted. Please try again.",
            });
          }
          controller.close();
        },
        cancel() {
          abort.abort();
        },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "application/x-ndjson; charset=utf-8",
          "Cache-Control": "no-store, no-transform",
          "X-Accel-Buffering": "no",
        },
      });
    })()
  );
  if (result.error) {
    logger.error("Assistant request failed", {
      name: result.error.name,
      status:
        "statusCode" in result.error ? result.error.statusCode : undefined,
    });
    throw result.error instanceof ApiError
      ? result.error
      : new ApiError(
          "The assistant couldn’t answer right now. Please try again.",
          503
        );
  }
  return result.data;
}
