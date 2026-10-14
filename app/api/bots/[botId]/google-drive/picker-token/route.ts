import { ApiError, apiOwnedBot, apiResponse } from "~/lib/api";
import { getGoogleDriveAccessToken } from "~/lib/integrations/google-drive";

import { env } from "~/env";

export function GET(
  _request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    const { botId } = await params;
    const { supabase, ownerId } = await apiOwnedBot(botId);
    if (
      !(env.GOOGLE_DRIVE_PICKER_APP_ID && env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY)
    )
      throw new ApiError("Google Drive import is not configured.", 503);
    const accessToken = await getGoogleDriveAccessToken(supabase, ownerId);
    return {
      accessToken,
      apiKey: env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY,
      appId: env.GOOGLE_DRIVE_PICKER_APP_ID,
    };
  });
}
