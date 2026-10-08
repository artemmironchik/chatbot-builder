import "server-only";
import { ApiError } from "~/lib/api";
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export function fileMime(name: string) {
  const extension = name.toLowerCase().split(".").at(-1);
  if (extension === "pdf") return "application/pdf";
  if (extension === "txt") return "text/plain";
  if (extension === "md" || extension === "markdown") return "text/markdown";
  throw new ApiError("Choose a PDF, TXT, or Markdown file.");
}
