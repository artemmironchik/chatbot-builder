import {
  ArrowRightIcon,
  BookOpenIcon,
  Code2Icon,
  MessageSquareTextIcon,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { WorkspaceLoading } from "~/components/layout/workspace-loading";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { getBillingAccount } from "~/lib/billing/account";
import { requireUser } from "~/lib/supabase/auth";

import { ROUTES } from "~/constants/routes";

export default function BotOverviewPage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <WorkspaceLoading
          className="min-h-[calc(100svh-4rem)]"
          label="Loading chatbot…"
        />
      }
    >
      <BotOverviewContent params={params} />
    </Suspense>
  );
}

async function BotOverviewContent({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const { botId } = await params;
  const user = await requireUser();
  const { plan } = await getBillingAccount(user.supabase, user.id);
  const { data: bot, error } = await user.supabase
    .from("bots")
    .select("id,name,description,greeting,is_public,theme_color")
    .eq("id", botId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error || !bot) notFound();

  const { data: documents } = await user.supabase
    .from("documents")
    .select("id,original_name,status,chunk_count,created_at")
    .eq("bot_id", botId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  const readyCount =
    documents?.filter((document) => document.status === "ready").length ?? 0;
  const { data: usage } = await user.supabase
    .from("monthly_usage")
    .select("question_count")
    .eq("owner_id", user.id)
    .eq("period_start", `${new Date().toISOString().slice(0, 7)}-01`)
    .maybeSingle();

  const actions = [
    {
      description: "Upload PDFs or text files and review processing status.",
      href: `${ROUTES.DASHBOARD}/${bot.id}/knowledge`,
      icon: BookOpenIcon,
      title: "Add knowledge",
    },
    {
      description: "Try questions and verify the sources behind answers.",
      href: `${ROUTES.DASHBOARD}/${bot.id}/playground`,
      icon: MessageSquareTextIcon,
      title: "Test your assistant",
    },
    {
      description: "Copy a script tag to add the chat to your website.",
      href: `${ROUTES.DASHBOARD}/${bot.id}/install`,
      icon: Code2Icon,
      title: "Install on your site",
    },
  ] as const;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="font-medium text-primary text-xs uppercase tracking-wide">
            Chatbot overview
          </p>
          <h1 className="font-heading font-semibold text-3xl tracking-tight">
            {bot.name}
          </h1>
          <p className="max-w-2xl text-muted-foreground text-sm leading-6">
            {bot.description ||
              "Your support assistant is ready for its knowledge."}
          </p>
        </div>
        <Button
          render={<Link href={`${ROUTES.DASHBOARD}/${bot.id}/settings`} />}
          variant="outline"
        >
          Edit settings
          <ArrowRightIcon />
        </Button>
      </header>

      <section
        aria-label="Chatbot setup progress"
        className="grid gap-3 sm:grid-cols-3"
      >
        <StatusCard
          label="Knowledge files ready"
          value={`${readyCount} / ${plan.files}`}
        />
        <StatusCard
          label="Account questions this month"
          value={`${usage?.question_count ?? 0} / ${plan.questions}`}
        />
        <StatusCard
          label="Website status"
          value={bot.is_public ? "Published" : "Draft"}
        />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading font-semibold text-xl">Next steps</h2>
          <p className="text-muted-foreground text-sm">
            Build and check your chatbot before you share it.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {actions.map(({ description, href, icon: Icon, title }) => (
            <Link className="group block" href={href} key={title}>
              <Card className="h-full gap-4 p-5 transition-colors group-hover:border-primary/40">
                <Icon aria-hidden="true" className="size-5 text-primary" />
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-6">
                    {description}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <Card className="gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Latest knowledge files</h2>
            <p className="mt-1 text-muted-foreground text-sm">
              Uploaded files stay private to your workspace.
            </p>
          </div>
          <Button
            render={<Link href={`${ROUTES.DASHBOARD}/${bot.id}/knowledge`} />}
            size="sm"
            variant="outline"
          >
            Manage files
          </Button>
        </div>
        {documents?.length ? (
          <ul className="divide-y">
            {documents.slice(0, 3).map((document) => (
              <li
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                key={document.id}
              >
                <span className="min-w-0 truncate font-medium">
                  {document.original_name}
                </span>
                <span className="text-muted-foreground capitalize">
                  {document.status === "ready"
                    ? `${document.chunk_count} sections ready`
                    : document.status}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed p-5 text-muted-foreground text-sm leading-6">
            No files yet. Add your first source to teach {bot.name} how to
            answer.
          </p>
        )}
      </Card>
    </div>
  );
}

function StatusCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="gap-3 p-5">
      <p className="text-muted-foreground text-sm">{label}</p>
      <p className="font-heading font-semibold text-2xl">{value}</p>
    </Card>
  );
}
