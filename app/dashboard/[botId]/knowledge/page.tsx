import { Suspense } from "react";

import { KnowledgeSources } from "~/components/dashboard/knowledge-sources";
import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { getBillingAccount } from "~/lib/billing/account";
import { getOwnedBot } from "~/lib/bots/ownership";
import { isGoogleDriveConfigured } from "~/lib/integrations/google-drive";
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
      "id,original_name,mime_type,status,byte_size,created_at,chunk_count,processing_error,processing_started_at,source_provider"
    )
    .eq("bot_id", botId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  const { plan } = await getBillingAccount(user.supabase, user.id);
  const { count, error: countError } = await user.supabase
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", user.id);
  const { data: driveConnection, error: driveError } = await user.supabase
    .from("google_drive_connections")
    .select("owner_id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error || countError || driveError)
    throw new Error("Unable to load knowledge sources.");
  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        description="Give your chatbot trusted information to answer from."
        title="Knowledge sources"
      />
      <KnowledgeSources
        accountFileCount={count ?? 0}
        botId={botId}
        documents={documents ?? []}
        fileLimit={plan.files}
        googleDriveConfigured={isGoogleDriveConfigured()}
        googleDriveConnected={Boolean(driveConnection)}
      />
    </div>
  );
}
