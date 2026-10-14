import { ApiError, apiOwnedBot, apiResponse, requireMutation } from "~/lib/api";
import { isGoogleDriveConfigured } from "~/lib/integrations/google-drive";

export function GET(
  _request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  return apiResponse(async () => {
    const { botId } = await params;
    const { supabase, ownerId } = await apiOwnedBot(botId);
    const { data, error } = await supabase
      .from("google_drive_connections")
      .select("owner_id")
      .eq("owner_id", ownerId)
      .maybeSingle();
    if (error) throw new ApiError("Unable to load Drive connection.", 503);
    return {
      connected: Boolean(data),
      configured: isGoogleDriveConfigured(),
    };
  });
}

export function DELETE(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  requireMutation(request);
  return apiResponse(async () => {
    const { botId } = await params;
    const { supabase, ownerId } = await apiOwnedBot(botId);
    const { error } = await supabase
      .from("google_drive_connections")
      .delete()
      .eq("owner_id", ownerId);
    if (error) throw new ApiError("Unable to disconnect Google Drive.", 503);
    return { success: true };
  });
}
