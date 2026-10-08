import { Suspense } from "react";

import { BotSettings } from "~/components/dashboard/bot-settings";
import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { getOwnedBot } from "~/lib/bots/ownership";
export default function SettingsPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading settings…" />}>
      <SettingsContent params={params} />
    </Suspense>
  );
}
async function SettingsContent({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = await params;
  const { bot } = await getOwnedBot(botId);
  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        description="A few simple choices shape every conversation."
        title="Make your chatbot yours"
      />
      <BotSettings bot={bot} />
    </div>
  );
}
