import Link from "next/link";
import { Suspense } from "react";

import { ChatPanel } from "~/components/chat/chat-panel";
import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { getBillingAccount } from "~/lib/billing/account";
import { getOwnedBot } from "~/lib/bots/ownership";
export default function PlaygroundPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading playground…" />}>
      <PlaygroundContent params={params} />
    </Suspense>
  );
}
async function PlaygroundContent({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = await params;
  const { bot, user } = await getOwnedBot(botId);
  const { plan } = await getBillingAccount(user.supabase, user.id);
  const { count, error } = await user.supabase
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("bot_id", botId)
    .eq("owner_id", user.id)
    .eq("status", "ready");
  if (error) throw new Error("Unable to load playground.");
  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        description="Ask a real question and see how your knowledge becomes an answer."
        title="Try your chatbot"
      />
      {count ? (
        <div className="h-[min(640px,75dvh)] w-full">
          <ChatPanel
            color={bot.theme_color}
            endpoint={`/api/bots/${botId}/chat`}
            greeting={bot.greeting}
            name={bot.name}
            setupBotId={botId}
            suggestions={bot.suggested_questions}
            voiceEnabled={plan.voice}
          />
        </div>
      ) : (
        <Card className="items-center gap-4 p-10 text-center">
          <h2 className="font-heading font-semibold text-xl">
            Your first answer starts with knowledge
          </h2>
          <p className="max-w-md text-muted-foreground text-sm">
            Upload a document and let your chatbot learn from it. Then come back
            to ask a question.
          </p>
          <Button render={<Link href={`/dashboard/${botId}/knowledge`} />}>
            Add knowledge
          </Button>
        </Card>
      )}
    </div>
  );
}
