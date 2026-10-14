import { NextResponse } from "next/server";
import { z } from "zod";

import { exchangeGoogleDriveCode } from "~/lib/integrations/google-drive";
import { createClient } from "~/lib/supabase/server";

import { env } from "~/env";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  const expectedState = request.headers
    .get("cookie")
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("google_drive_oauth_state="))
    ?.slice("google_drive_oauth_state=".length);
  const [botId] = state?.split(".") ?? [];
  const validBotId = z.uuid().safeParse(botId);
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const returnUrl = new URL(
    validBotId.success ? `/dashboard/${botId}/knowledge` : "/dashboard",
    env.NEXT_PUBLIC_BASE_URL
  );
  if (
    !state ||
    state !== expectedState ||
    !code ||
    !validBotId.success ||
    !claims?.claims?.sub
  ) {
    returnUrl.searchParams.set("drive", "error");
    const failedResponse = NextResponse.redirect(returnUrl);
    failedResponse.cookies.delete("google_drive_oauth_state");
    return failedResponse;
  }
  const { data: bot } = await supabase
    .from("bots")
    .select("id")
    .eq("id", validBotId.data)
    .eq("owner_id", claims.claims.sub)
    .maybeSingle();
  if (!bot) {
    returnUrl.searchParams.set("drive", "error");
    const failedResponse = NextResponse.redirect(returnUrl);
    failedResponse.cookies.delete("google_drive_oauth_state");
    return failedResponse;
  }

  try {
    const encryptedRefreshToken = await exchangeGoogleDriveCode(code);
    const { error } = await supabase.from("google_drive_connections").upsert(
      {
        owner_id: claims.claims.sub,
        encrypted_refresh_token: encryptedRefreshToken,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "owner_id" }
    );
    if (error) throw error;
    returnUrl.searchParams.set("drive", "connected");
  } catch {
    returnUrl.searchParams.set("drive", "error");
  }
  const completedResponse = NextResponse.redirect(returnUrl);
  completedResponse.cookies.delete("google_drive_oauth_state");
  return completedResponse;
}
