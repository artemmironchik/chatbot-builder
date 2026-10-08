import { Suspense } from "react";

import { PageHeading } from "~/components/dashboard/page-heading";
import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { Card } from "~/ui/card";

import { getOwnedBot } from "~/lib/bots/ownership";
export default function FeedbackPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading label="Loading feedback…" />}>
      <FeedbackContent params={params} />
    </Suspense>
  );
}
async function FeedbackContent({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = await params;
  const { user } = await getOwnedBot(botId);
  const { data, error } = await user.supabase
    .from("answer_feedback")
    .select("id,question,answer,helpful,created_at")
    .eq("bot_id", botId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Unable to load feedback.");
  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        description="Review rated answers to find helpful responses and gaps in your knowledge."
        title="Learn from every answer"
      />
      {data?.length ? (
        <div className="flex flex-col gap-4">
          {data.map((item) => (
            <Card className="gap-3 p-5" key={item.id}>
              <div className="flex justify-between gap-4">
                <span className="rounded-md border px-2 py-1 text-xs">
                  {item.helpful ? "Helpful" : "Needs improvement"}
                </span>
                <time
                  className="text-muted-foreground text-xs"
                  dateTime={item.created_at}
                >
                  {item.created_at.slice(0, 10)}
                </time>
              </div>
              <h2 className="font-semibold text-sm">{item.question}</h2>
              <p className="whitespace-pre-wrap text-muted-foreground text-sm leading-6">
                {item.answer}
              </p>
              {item.helpful ? null : (
                <p className="text-xs">
                  Review your sources and add missing information to improve
                  future answers.
                </p>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="items-center gap-3 p-10 text-center">
          <h2 className="font-heading font-semibold text-xl">
            Feedback starts with a conversation
          </h2>
          <p className="max-w-md text-muted-foreground text-sm">
            When someone rates an answer, it appears here. Use unhelpful answers
            to spot missing or unclear knowledge.
          </p>
        </Card>
      )}
    </div>
  );
}
