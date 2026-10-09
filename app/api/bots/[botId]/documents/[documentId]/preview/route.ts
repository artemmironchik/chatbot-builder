import { NextResponse } from "next/server";
import { z } from "zod";

import { ApiError, apiOwnedBot, apiResponse } from "~/lib/api";
import { readKnowledgeText } from "~/lib/knowledge/processing";
export function GET(
  request: Request,
  { params }: { params: Promise<{ botId: string; documentId: string }> }
) {
  return apiResponse(async () => {
    const { botId, documentId } = await params;
    if (!z.uuid().safeParse(documentId).success)
      throw new ApiError("File not found.", 404);
    const { supabase, ownerId } = await apiOwnedBot(botId);
    const { data: document, error } = await supabase
      .from("documents")
      .select("storage_path,original_name,mime_type")
      .eq("id", documentId)
      .eq("bot_id", botId)
      .eq("owner_id", ownerId)
      .maybeSingle();
    if (error || !document) throw new ApiError("File not found.", 404);
    if (
      !["application/pdf", "text/plain", "text/markdown"].includes(
        document.mime_type
      )
    )
      throw new ApiError("This file cannot be previewed.");
    const { data: file, error: downloadError } = await supabase.storage
      .from("knowledge")
      .download(document.storage_path);
    if (downloadError || !file)
      throw new ApiError("Unable to load this file. Please try again.", 503);
    const download = new URL(request.url).searchParams.get("download") === "1";
    if (
      !download &&
      request.headers.get("accept")?.includes("application/json")
    ) {
      const text = await readKnowledgeText(file, document.mime_type);
      if (text.length > 50_000)
        throw new ApiError("This file has too much text to preview.");
      return NextResponse.json(
        { text },
        { headers: { "Cache-Control": "private, no-store", Vary: "Accept" } }
      );
    }
    return new Response(file.stream(), {
      headers: {
        "Content-Type":
          document.mime_type === "application/pdf"
            ? "application/pdf"
            : "text/plain; charset=utf-8",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(document.original_name)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
      },
    });
  });
}
