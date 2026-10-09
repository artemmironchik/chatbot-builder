import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { ChatPanel } from "~/components/chat/chat-panel";
import { DemoChatClient } from "~/components/chat/demo-chat-client";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { ApiError } from "~/lib/api";
import { getBotVoiceEnabled } from "~/lib/billing/voice";
import { getPublishedBot } from "~/lib/bots/published";

import { tryCatch } from "~/utils/try-catch";

import { env } from "~/env";
export default function WidgetPage({
  params,
  searchParams,
}: {
  params: Promise<{ botId: string }>;
  searchParams: Promise<{ demo?: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading assistant…" />}>
      <WidgetContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
async function WidgetContent({
  params,
  searchParams,
}: {
  params: Promise<{ botId: string }>;
  searchParams: Promise<{ demo?: string }>;
}) {
  await connection();
  const { botId } = await params;
  const result = await tryCatch(getPublishedBot(botId));
  if (result.error) {
    if (result.error instanceof ApiError && result.error.status === 404)
      notFound();
    throw result.error;
  }
  const { bot, supabase } = result.data;
  const voiceEnabled = await getBotVoiceEnabled(supabase, botId);
  const demo = (await searchParams).demo === "1" && botId === env.DEMO_BOT_ID;
  return (
    <main className="h-dvh w-full p-2">
      {demo ? (
        <DemoChatClient bot={bot} voiceEnabled={voiceEnabled} />
      ) : (
        <ChatPanel
          color={bot.theme_color}
          compact
          endpoint={`/api/widget/${botId}/chat`}
          greeting={bot.greeting}
          name={bot.name}
          suggestions={bot.suggested_questions}
          voiceEnabled={voiceEnabled}
        />
      )}
    </main>
  );
}
