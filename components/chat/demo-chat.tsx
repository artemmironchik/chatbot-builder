import { connection } from "next/server";

import { DemoWidget } from "~/components/chat/demo-widget";

import { getPublishedBot } from "~/lib/bots/published";

import { tryCatch } from "~/utils/try-catch";

import { env } from "~/env";
export async function DemoChat() {
  if (!env.DEMO_BOT_ID) return null;
  await connection();
  const result = await tryCatch(getPublishedBot(env.DEMO_BOT_ID));
  if (result.error) return null;
  return <DemoWidget botId={result.data.bot.id} />;
}
