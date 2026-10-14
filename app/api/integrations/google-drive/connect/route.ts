import { randomBytes } from "node:crypto";

import { NextResponse } from "next/server";
import { z } from "zod";

import {
  googleDriveRedirectUri,
  isGoogleDriveConfigured,
} from "~/lib/integrations/google-drive";
import { createClient } from "~/lib/supabase/server";

import { env } from "~/env";

export async function GET(request: Request) {
  const target = new URL(request.url);
  const botId = target.searchParams.get("botId");
  const parsedBot = z.uuid().safeParse(botId);
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub)
    return NextResponse.redirect(new URL("/sign-in", env.NEXT_PUBLIC_BASE_URL));
  if (!parsedBot.success)
    return NextResponse.redirect(
      new URL("/dashboard", env.NEXT_PUBLIC_BASE_URL)
    );
  if (!isGoogleDriveConfigured())
    return NextResponse.redirect(
      new URL(
        `/dashboard/${parsedBot.data}/knowledge?drive=unavailable`,
        env.NEXT_PUBLIC_BASE_URL
      )
    );
  const { data: bot } = await supabase
    .from("bots")
    .select("id")
    .eq("id", parsedBot.data)
    .eq("owner_id", claims.claims.sub)
    .maybeSingle();
  if (!bot)
    return NextResponse.redirect(
      new URL("/dashboard", env.NEXT_PUBLIC_BASE_URL)
    );

  const state = `${bot.id}.${randomBytes(24).toString("base64url")}`;
  const authorization = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorization.search = new URLSearchParams({
    client_id: env.GOOGLE_DRIVE_CLIENT_ID ?? "",
    redirect_uri: googleDriveRedirectUri(),
    response_type: "code",
    scope: "https://www.googleapis.com/auth/drive.file",
    access_type: "offline",
    prompt: "consent",
    state,
  }).toString();
  const response = NextResponse.redirect(authorization);
  response.cookies.set("google_drive_oauth_state", state, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/api/integrations/google-drive/callback",
  });
  return response;
}
