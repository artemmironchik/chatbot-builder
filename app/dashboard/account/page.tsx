import { Suspense } from "react";

import { AccountSettings } from "~/components/dashboard/account-settings";
import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { requireUser } from "~/lib/supabase/auth";

export default function AccountPage() {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading account…" />}>
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  const user = await requireUser();

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        description="Update your profile and keep your account secure."
        title="Account settings"
      />
      <AccountSettings email={user.email} name={user.name} />
    </div>
  );
}
