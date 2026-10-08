import "server-only";
import { notFound } from "next/navigation";
import { z } from "zod";

import { requireUser } from "~/lib/supabase/auth";

export async function getOwnedBot(botId: string) {
  if (!z.uuid().safeParse(botId).success) notFound();
  const user = await requireUser();
  const { data: bot, error } = await user.supabase
    .from("bots")
    .select("*")
    .eq("id", botId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Unable to load chatbot.");
  if (!bot) notFound();
  return { bot, user };
}
