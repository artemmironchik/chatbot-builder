"use server";

import { requireUser } from "~/lib/supabase/auth";
import { invalidateWorkspace } from "~/lib/workspace/invalidation";

export async function refreshWorkspace() {
  await requireUser();
  // Usage and chatbot lists are shared by the sidebar and every bot page.
  // A Server Action also clears previously visited client routes after a mutation.
  invalidateWorkspace();
}
