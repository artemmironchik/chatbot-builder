import { z } from "zod";

export const conversationTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(2000),
});

export type ConversationTurn = z.infer<typeof conversationTurnSchema>;
