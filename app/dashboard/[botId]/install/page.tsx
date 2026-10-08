import { Suspense } from "react";

import { InstallWidget } from "~/components/dashboard/install-widget";
import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { getOwnedBot } from "~/lib/bots/ownership";
export default function InstallPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading installation…" />}>
      <InstallContent params={params} />
    </Suspense>
  );
}
async function InstallContent({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = await params;
  const { bot, user } = await getOwnedBot(botId);
  const { count, error } = await user.supabase
    .from("documents")
    .select("id", { head: true, count: "exact" })
    .eq("bot_id", botId)
    .eq("owner_id", user.id)
    .eq("status", "ready");
  if (error) throw new Error("Unable to load installation.");
  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        description="Bring answers to the place your customers already are."
        title="Install your widget"
      />
      <InstallWidget
        botId={botId}
        hasKnowledge={Boolean(count)}
        published={bot.is_public}
      />
    </div>
  );
}
