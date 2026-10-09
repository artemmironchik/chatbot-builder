import { timingSafeEqual } from "node:crypto";

import { ApiError, apiResponse } from "~/lib/api";
import { createPublicClient } from "~/lib/supabase/public";

import logger from "~/utils/logger";
import { tryCatch } from "~/utils/try-catch";

import { env } from "~/env";

export const maxDuration = 20;

export function GET(request: Request) {
  return apiResponse(async () => {
    if (!env.CRON_SECRET)
      throw new ApiError("Database health check is not configured.", 503);

    const received = Buffer.from(request.headers.get("authorization") ?? "");
    const expected = Buffer.from(`Bearer ${env.CRON_SECRET}`);
    if (
      received.length !== expected.length ||
      !timingSafeEqual(received, expected)
    )
      throw new ApiError("Unauthorized.", 401);

    const result = await tryCatch(
      (async () => {
        const supabase = createPublicClient();
        // HEAD reads execute real database queries without returning customer data.
        // No writes, storage operations, AI calls, or exact-count scans are needed.
        for (let read = 0; read < 3; read++) {
          const { error } = await supabase
            .from("bots")
            .select("id", { head: true })
            .limit(1)
            .abortSignal(AbortSignal.timeout(5000));
          if (error) {
            logger.error("Scheduled database query failed", {
              code: error.code,
            });
            throw new Error("Database health query failed.");
          }
        }
      })()
    );
    if (result.error) {
      logger.error("Scheduled database health check failed", {
        name: result.error.name,
      });
      throw new ApiError("Database health check failed.", 503);
    }

    return { ok: true };
  });
}
