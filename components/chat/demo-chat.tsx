import { connection } from "next/server";

import { DemoChatClient } from "~/components/chat/demo-chat-client";

import { getPublishedBot } from "~/lib/bots/published";

import { tryCatch } from "~/utils/try-catch";

import { env } from "~/env";
export async function DemoChat() {
  if (!env.DEMO_BOT_ID) return null;
  await connection();
  const result = await tryCatch(getPublishedBot(env.DEMO_BOT_ID));
  if (result.error) return null;
  const { bot } = result.data;
  return (
    <section className="grid items-start gap-8 lg:grid-cols-2" id="try-it">
      <div className="flex flex-col gap-4">
        <span className="font-medium text-primary text-sm">
          Try it yourself
        </span>
        <h2 className="font-heading font-semibold text-3xl tracking-tight sm:text-4xl">
          See knowledge become an answer.
        </h2>
        <p className="max-w-md text-muted-foreground leading-7">
          This assistant knows a sample store’s return and shipping policy. Ask
          a question and see the answer arrive, with its source.
        </p>
      </div>
      <DemoChatClient bot={bot} />
    </section>
  );
}
