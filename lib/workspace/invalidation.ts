import "server-only";

import { revalidatePath } from "next/cache";

export function invalidateWorkspace() {
  // Counts, quotas, and sidebar onboarding are shared across dashboard pages.
  revalidatePath("/dashboard", "layout");
}
