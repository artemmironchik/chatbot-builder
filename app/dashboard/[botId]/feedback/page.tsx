import { Suspense } from "react";

import { FeedbackList } from "~/components/dashboard/feedback-list";
import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { getBillingAccount } from "~/lib/billing/account";
import { getOwnedBot } from "~/lib/bots/ownership";
export default function FeedbackPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading feedback…" />}>
      <FeedbackContent params={params} />
    </Suspense>
  );
}
async function FeedbackContent({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = await params;
  const { user, bot } = await getOwnedBot(botId);
  const { plan } = await getBillingAccount(user.supabase, user.id);
  const { data, error } = await user.supabase
    .from("answer_feedback")
    .select("id,question,answer,helpful,created_at,reviewed_at,review_note")
    .eq("bot_id", botId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Unable to load feedback.");
  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        description="Review rated answers to find helpful responses and gaps in your knowledge."
        title="Learn from every answer"
      />
      <FeedbackList
        bot={bot}
        botId={botId}
        items={data ?? []}
        voiceEnabled={plan.voice}
      />
    </div>
  );
}
