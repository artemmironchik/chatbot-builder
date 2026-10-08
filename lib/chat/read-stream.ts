import type { ConversationTurn } from "~/lib/chat/conversation";

export type AnswerEvent =
  | { type: "delta"; text: string }
  | { type: "done"; sources: { number: number; name: string }[] }
  | { type: "error"; message: string };
export async function readAnswerStream(
  endpoint: string,
  question: string,
  signal: AbortSignal,
  onEvent: (event: AnswerEvent) => void,
  history: ConversationTurn[] = []
) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-askumo-request": "1" },
    body: JSON.stringify({ question, history }),
    signal,
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Unable to answer. Please try again.");
  }
  if (!response.body) throw new Error("Connection lost. Please try again.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let complete = false;
  function consume(line: string) {
    if (!line.trim()) return;
    const event = JSON.parse(line) as AnswerEvent;
    if (event.type === "error") throw new Error(event.message);
    if (event.type === "done") complete = true;
    onEvent(event);
  }
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      let newline = buffer.indexOf("\n");
      while (newline !== -1) {
        consume(buffer.slice(0, newline));
        buffer = buffer.slice(newline + 1);
        newline = buffer.indexOf("\n");
      }
      if (done) break;
    }
    if (buffer.trim()) consume(buffer);
    if (!complete)
      throw new Error("The answer was interrupted. Please try again.");
  } finally {
    await reader.cancel();
    reader.releaseLock();
  }
}
