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
  if (error || !response) throw new Error("Connection lost. Please try again.");
  const { data, error: parseError } = await tryCatch(response.json());
  if (parseError) throw new Error("Something went wrong. Please try again.");
  if (!response.ok)
    throw new Error(data?.error || "Something went wrong. Please try again.");
  return data as T;
}
