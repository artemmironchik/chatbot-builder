import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { ChatPanel } from "~/components/chat/chat-panel";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { ApiError } from "~/lib/api";
import { getPublishedBot } from "~/lib/bots/published";

import { tryCatch } from "~/utils/try-catch";
export default function WidgetPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading assistant…" />}>
      <WidgetContent params={params} />
    </Suspense>
  );
}
async function WidgetContent({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  await connection();
  const { botId } = await params;
  const result = await tryCatch(getPublishedBot(botId));
  if (result.error) {
    if (result.error instanceof ApiError && result.error.status === 404)
      notFound();
    throw result.error;
  }
  const { bot } = result.data;
  return (
    <main className="h-dvh w-full p-2">
      <ChatPanel
        color={bot.theme_color}
        endpoint={`/api/widget/${botId}/chat`}
        greeting={bot.greeting}
        name={bot.name}
      />
    </main>
  );
}
