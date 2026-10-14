import type { Metadata } from "next";
import Link from "next/link";

import { AccountButton } from "~/components/auth/account-links";
import { PublicPage } from "~/components/layout/public-page";

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "~/ui/accordion";
import { Button } from "~/ui/button";
import { Card } from "~/ui/card";

import { PLANS } from "~/lib/billing/plans";

export const metadata: Metadata = {
  title: "FAQ | Askumo",
  description:
    "Answers about chatbot setup, knowledge files, voice messages, website widgets and Askumo plans.",
};

const groups = [
  {
    id: "getting-started",
    title: "Getting started",
    items: [
      {
        question: "What does Askumo do?",
        answer:
          "Askumo turns uploaded company documents into a chatbot that answers questions from that knowledge. You can test its answers, see supporting sources, collect feedback, and embed it on a website.",
      },
      {
        question: "How do I build my first chatbot?",
        answer:
          "Create an account, choose Create chatbot in the workspace, and give it a name. Upload a source in Knowledge, wait until it is ready, and try a question in Playground. Customize the welcome message and suggested questions in Settings, then publish from Install widget.",
      },
      {
        question: "Do I need to code?",
        answer:
          "No code is needed to create, configure, or test an assistant. Installing it requires adding a small script snippet to your website. Someone with access to your website’s code or custom-code settings can do that.",
      },
    ],
  },
  {
    id: "knowledge",
    title: "Knowledge and answers",
    items: [
      {
        question: "Which files can I upload?",
        answer:
          "PDF, DOCX, TXT, MD, and Markdown files are supported, including selected PDFs, Word files, text files, and Google Docs imported from Google Drive. Each source can be up to 3 MB and counts toward your plan’s file limit. Drive imports are snapshots; changes in Drive are not synced automatically. Text-based PDFs work best; scanned image-only PDFs may not provide readable text.",
      },
      {
        question: "Can I import knowledge from Google Drive?",
        answer:
          "Yes. Connect Google Drive, choose a supported file, and it will be copied into your private knowledge sources for processing. Each imported file uses one knowledge-file slot. Imports are snapshots, so remove and import again to use an updated version.",
      },
      {
        question: "What if the documents don’t contain an answer?",
        answer:
          "The assistant can greet visitors, respond to thanks, ask clarifying questions, and use recent messages to understand follow-ups. Company facts must come from relevant knowledge sources; if the documents do not support an answer, it says so. AI can still make mistakes, so check citations and test important questions before publishing.",
      },
      {
        question: "How can I improve a poor answer?",
        answer:
          "Rate it as unhelpful, review the saved question and answer on Feedback, and add a note. Update or add a clearer knowledge source, then retest the question and mark it reviewed. Ratings do not automatically rewrite your documents or retrain a model.",
      },
      {
        question: "Can I replace outdated information?",
        answer:
          "Remove the old source from Knowledge and upload an updated file. Once processing finishes, new answers can use the updated knowledge. Removing a file does not erase answers or feedback already collected.",
      },
    ],
  },
  {
    id: "widget",
    title: "Widget and voice",
    items: [
      {
        question: "How do I add the widget to a website?",
        answer:
          "Open Install widget, publish the chatbot, and copy its script snippet into your website. The launcher opens a chat panel in the bottom-right corner. Unpublishing stops new public requests.",
      },
      {
        question: "Can I customize the chat experience?",
        answer:
          "Settings lets you change the assistant’s name, welcome message, response style, accent color, and up to three suggested questions. Suggested questions appear as clickable options inside the chat. Each chatbot has its own settings.",
      },
      {
        question: "How do voice messages work?",
        answer:
          "Voice input is included on Starter and Pro. Choose the microphone inside the message field and allow microphone access. Record up to 30 seconds; Gemini transcribes the audio into the field. Review or edit the text before sending. Voice input needs a supported browser and a secure connection.",
      },
      {
        question: "Can I try it before signing up?",
        answer:
          "Open Try Askumo at the bottom-right of the landing page. The demo answers questions about a sample store’s returns and shipping. You can submit two questions before the next attempt asks you to create an account or sign in.",
      },
    ],
  },
  {
    id: "plans-privacy",
    title: "Plans and privacy",
    items: [
      {
        question: "What is included in each plan?",
        answer: `Free includes ${PLANS.free.bots} chatbot, ${PLANS.free.files} knowledge files, and ${PLANS.free.questions} questions per month. Starter is $${PLANS.starter.price}/month with ${PLANS.starter.bots} chatbot, ${PLANS.starter.files} files, and ${PLANS.starter.questions} questions. Pro is $${PLANS.pro.price}/month with ${PLANS.pro.bots} chatbots, ${PLANS.pro.files} files, and ${PLANS.pro.questions.toLocaleString("en-US")} questions. All plans include the widget, Playground, citations, and answer feedback. Starter and Pro also include voice input.`,
      },
      {
        question: "Are limits shared across my chatbots?",
        answer:
          "Yes. File and monthly question limits belong to the account and are shared across its chatbots. The workspace shows current usage. Every uploaded file also has its own 3 MB limit.",
      },
      {
        question: "Does checkout collect real money?",
        answer:
          "This evaluation environment uses Stripe test mode. Checkout and subscription management work and update your plan, but test payments do not move real money. Use Stripe test payment details rather than a real card.",
      },
      {
        question: "Can I change or cancel a subscription?",
        answer:
          "Open Plan and billing. The active plan is highlighted, and Manage subscription opens Stripe in a separate tab. You can change or cancel there. Cancellation can take effect at the period end shown in billing. A downgrade preserves existing knowledge and chatbots but can prevent adding more until you are within the lower plan’s limits.",
      },
      {
        question: "Are uploaded documents public?",
        answer: (
          <p>
            Original files stay in the authenticated workspace. A published
            assistant can disclose information from them through its answers and
            citations. Google processes knowledge, questions, and voice input;
            its data terms depend on the service tier. Use non-sensitive sample
            content for evaluation. Read the{" "}
            <Link
              className="text-foreground underline underline-offset-4"
              href="/privacy-policy"
            >
              Privacy Policy
            </Link>{" "}
            before uploading or publishing.
          </p>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <PublicPage
      description="Everything you need to create an assistant, check its answers, and put it on your website."
      eyebrow="Help center"
      title="Frequently asked questions"
    >
      <nav aria-label="FAQ categories" className="flex flex-wrap gap-2">
        {groups.map((group) => (
          <Button
            key={group.id}
            render={<Link href={`#${group.id}`} />}
            size="sm"
            variant="outline"
          >
            {group.title}
          </Button>
        ))}
      </nav>
      <div className="flex flex-col gap-8">
        {groups.map((group) => (
          <section
            aria-labelledby={`${group.id}-title`}
            className="scroll-mt-24"
            id={group.id}
            key={group.id}
          >
            <h2
              className="mb-4 font-heading font-semibold text-xl"
              id={`${group.id}-title`}
            >
              {group.title}
            </h2>
            <Card className="gap-0 px-5 sm:px-6">
              <Accordion multiple>
                {group.items.map((item) => (
                  <AccordionItem key={item.question} value={item.question}>
                    <AccordionTrigger>{item.question}</AccordionTrigger>
                    <AccordionPanel className="max-w-3xl leading-7">
                      {item.answer}
                    </AccordionPanel>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          </section>
        ))}
      </div>
      <Card className="items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading font-semibold text-xl">
            Ready for a first answer?
          </h2>
          <p className="mt-2 text-muted-foreground text-sm">
            Start with a document and one question.
          </p>
        </div>
        <AccountButton />
      </Card>
    </PublicPage>
  );
}
