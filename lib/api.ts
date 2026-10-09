import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "~/lib/supabase/server";

import logger from "~/utils/logger";
import { tryCatch } from "~/utils/try-catch";

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function apiResponse(operation: () => Promise<unknown>) {
  const { data, error } = await tryCatch(operation());
  if (error) {
    if (!(error instanceof ApiError))
      logger.error("API operation failed", {
        name: error.name,
        frame: error.stack?.split("\n")[1],
      });
    return NextResponse.json(
      {
        error:
          error instanceof ApiError
            ? error.message
            : "Something went wrong. Please try again.",
      },
      {
        status: error instanceof ApiError ? error.status : 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
  if (data instanceof Response) return data;
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

export function requireMutation(request: Request) {
  if (request.headers.get("x-askumo-request") !== "1")
    throw new ApiError("Request not allowed.", 403);
}

export async function apiOwnedBot(
  botId: string,
  { allowDeleting = false }: { allowDeleting?: boolean } = {}
) {
  if (!z.uuid().safeParse(botId).success)
    throw new ApiError("Chatbot not found.", 404);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub)
    throw new ApiError("Please sign in to continue.", 401);
  const ownerId = data.claims.sub;
  const { data: bot, error: botError } = await supabase
    .from("bots")
    .select("*")
    .eq("id", botId)
    .eq("owner_id", ownerId)
    .maybeSingle();
  if (botError) throw new ApiError("Unable to load chatbot.", 503);
  if (!bot) throw new ApiError("Chatbot not found.", 404);
  if (bot.deletion_started_at && !allowDeleting)
    throw new ApiError(
      "This chatbot is being deleted. Finish deleting it in Settings.",
      409
    );
  return { supabase, bot, ownerId };
}
