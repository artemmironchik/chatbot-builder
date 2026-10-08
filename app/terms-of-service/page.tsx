import type { Metadata } from "next";
import Link from "next/link";

import { LegalContent } from "~/components/layout/legal-content";
import { PublicPage } from "~/components/layout/public-page";

export const metadata: Metadata = {
  title: "Terms of Service | Askumo",
  description:
    "Terms for evaluating Askumo, managing chatbot knowledge, publishing widgets and using test subscriptions.",
};

const sections = [
  {
    id: "service",
    title: "Using Askumo",
    content: (
      <>
        <p>
          These terms apply to your use of Askumo’s website, workspace, and chat
          widgets. Askumo lets you create assistants from uploaded knowledge,
          test their answers, and publish them on websites.
        </p>
        <p>
          The current service is an evaluation environment. Features,
          availability, and limits may change as it develops. Use non-sensitive
          sample information and keep copies of files you need. This environment
          is not offered with a service-level or uninterrupted-availability
          commitment.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Accounts and eligibility",
    content: (
      <>
        <p>
          You must be at least 18 years old and authorized to use any business
          information you provide. If you use Askumo for an organization, you
          must have permission to act for it.
        </p>
        <p>
          Provide accurate account information, protect your credentials, and
          use your account responsibly. Account settings lets you update your
          display name and password. Access may be restricted to protect the
          service or address misuse.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "Knowledge and content rights",
    content: (
      <>
        <p>
          You retain rights you already hold in your uploaded files and other
          content. You give Askumo permission to store, process, index, and send
          that content to its service providers as needed to deliver the
          features you use. The{" "}
          <Link href="/privacy-policy">Privacy Policy</Link> explains this
          processing.
        </p>
        <p>
          Upload or submit only information you are entitled to use. Do not
          provide sensitive personal data, secrets, or confidential material in
          this evaluation environment. You are responsible for the accuracy,
          permissions, and suitability of your knowledge.
        </p>
      </>
    ),
  },
  {
    id: "publishing",
    title: "Publishing a chatbot",
    content: (
      <>
        <p>
          Publishing makes a chatbot available to visitors and permits it to
          answer from its knowledge. Visitors may see information from your
          documents and their source names even though original files remain
          private to your workspace.
        </p>
        <p>
          Review knowledge and answers before publishing. If you embed a chatbot
          on another website, you are responsible for that website’s notices,
          permissions, and use of visitor information. You can unpublish to stop
          new public requests.
        </p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI answers and voice input",
    content: (
      <>
        <p>
          AI output can be incomplete or incorrect. Citations help you check
          supporting information; they do not guarantee accuracy. Review answers
          before relying on them. The service is not intended to provide
          professional medical, legal, financial, or other regulated advice.
        </p>
        <p>
          Voice input uses microphone permission and sends audio for
          transcription. Review the transcribed text before sending it. Google’s{" "}
          <a
            href="https://ai.google.dev/gemini-api/terms"
            rel="noreferrer"
            target="_blank"
          >
            Gemini API terms
          </a>{" "}
          govern its processing, including rules that differ between unpaid and
          paid services.
        </p>
      </>
    ),
  },
  {
    id: "billing",
    title: "Plans and test subscriptions",
    content: (
      <>
        <p>
          Available plans and their limits appear on the{" "}
          <Link href="/#pricing">pricing section</Link> and Plan and billing
          page. File and monthly question limits are shared across chatbots in
          an account. Upgrades, changes, and cancellation are handled through
          Stripe.
        </p>
        <p>
          This environment runs Stripe in test mode. Listed prices describe the
          plans, and completed test checkout changes the account’s plan, but no
          real subscription payment is collected. Use Stripe’s test payment
          details rather than a real card.
        </p>
        <p>
          Cancellation can take effect at the end of the current period shown in
          billing. A downgrade preserves existing chatbots and knowledge, but
          you may need to reduce usage before adding more. Current limits and
          subscription state are shown in the workspace.
        </p>
      </>
    ),
  },
  {
    id: "conduct",
    title: "Acceptable use",
    content: (
      <ul>
        <li>
          Do not use the service for unlawful, deceptive, abusive, or harmful
          activity.
        </li>
        <li>
          Do not upload content that infringes someone else’s rights or that you
          lack permission to disclose.
        </li>
        <li>
          Do not attempt to access another account’s private data, bypass
          authentication or plan limits, or interfere with the service.
        </li>
        <li>
          Do not submit automated traffic that disrupts availability, attempt to
          extract credentials, or bypass AI-provider safeguards.
        </li>
        <li>
          Follow applicable law and the requirements of the services involved in
          processing your requests.
        </li>
      </ul>
    ),
  },
  {
    id: "availability",
    title: "Availability and responsibility",
    content: (
      <>
        <p>
          The service is provided as available for evaluation. Processing may
          fail, limits may be reached, and features may be interrupted or
          changed. Keep independent copies of important content and verify
          generated output.
        </p>
        <p>
          To the extent permitted by applicable law, Askumo does not guarantee
          the accuracy of AI output or accept responsibility for losses
          resulting from reliance on that output or use outside the stated
          evaluation purpose. These terms do not exclude rights or liabilities
          that applicable law does not allow to be excluded.
        </p>
      </>
    ),
  },
  {
    id: "ending",
    title: "Ending use and changes",
    content: (
      <>
        <p>
          You can stop using Askumo, remove uploaded knowledge, unpublish
          chatbots, and cancel a test subscription. Stopping use or canceling a
          subscription does not automatically delete account data; see the{" "}
          <Link href="/privacy-policy#retention">retention section</Link>.
        </p>
        <p>
          We may revise these terms as features and service arrangements change.
          The date above identifies this version. Review updated terms before
          continuing to use changed features.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <PublicPage
      description="Clear expectations for accounts, knowledge, AI answers, published widgets, and subscriptions."
      eyebrow="Legal"
      title="Terms of Service"
    >
      <LegalContent sections={sections} />
    </PublicPage>
  );
}
