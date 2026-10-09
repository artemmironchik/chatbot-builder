import { refreshWorkspace } from "~/app/dashboard/workspace-actions";

import { toast } from "~/ui/toast-helpers";

import { tryCatch } from "~/utils/try-catch";

export async function clientRequest<T>(
  url: string,
  method: string,
  body?: unknown
): Promise<T> {
  const { data: response, error } = await tryCatch(
    fetch(url, {
      method,
      headers: { "Content-Type": "application/json", "x-askumo-request": "1" },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  );
  const workspaceMutation =
    !["GET", "HEAD"].includes(method.toUpperCase()) &&
    (url.startsWith("/api/bots/") ||
      url === "/api/account" ||
      url === "/api/billing/confirm");
  const deletesCurrentBot =
    method.toUpperCase() === "DELETE" && /^\/api\/bots\/[^/]+$/.test(url);
  if (workspaceMutation && !deletesCurrentBot && response?.status !== 401) {
    // Processing can change a source to failed even when the request fails.
    // Keep a refresh failure separate from the mutation's own result.
    const refresh = await tryCatch(refreshWorkspace());
    if (refresh.error)
      toast.error(
        "Couldn’t refresh the workspace. Reload to see the latest changes."
      );
  }
  if (error || !response) throw new Error("Connection lost. Please try again.");
  const { data, error: parseError } = await tryCatch(response.json());
  if (parseError) throw new Error("Something went wrong. Please try again.");
  if (!response.ok)
    throw new Error(data?.error || "Something went wrong. Please try again.");
  return data as T;
}
