import { Suspense } from "react";

import { KnowledgeSources } from "~/components/dashboard/knowledge-sources";
import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { getOwnedBot } from "~/lib/bots/ownership";
export default function KnowledgePage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading knowledge…" />}>
      <KnowledgeContent params={params} />
    </Suspense>
  );
}
async function KnowledgeContent({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = await params;
  const { user } = await getOwnedBot(botId);
  const { data: documents, error } = await user.supabase
    .from("documents")
    .select(
      "id,original_name,status,byte_size,created_at,chunk_count,processing_error,processing_started_at"
    )
    .eq("bot_id", botId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load knowledge sources.");
  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        description="Give your chatbot trusted information to answer from."
        title="Knowledge sources"
      />
      <KnowledgeSources botId={botId} documents={documents ?? []} />
    </div>
  );
}
