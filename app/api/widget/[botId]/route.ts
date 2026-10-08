import { NextResponse } from "next/server";

import { apiResponse } from "~/lib/api";
import { getPublishedBot } from "~/lib/bots/published";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  const response = await apiResponse(async () => {
    const { botId } = await params;
    const { bot } = await getPublishedBot(botId);
    return bot;
  });
  response.headers.set("Access-Control-Allow-Origin", "*");
  return response;
}
export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
    },
  });
}
