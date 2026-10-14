import type { Metadata } from "next";
import Link from "next/link";

import { LegalContent } from "~/components/layout/legal-content";
import { PublicPage } from "~/components/layout/public-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Askumo",
  description:
    "How Askumo handles account information, knowledge files, questions, voice input and feedback.",
};

const sections = [
  {
    id: "scope",
    title: "About this policy",
    content: (
      <>
        <p>
          This policy explains how Askumo handles information when you use its
          website, chatbot workspace, and public chat widgets. Askumo is
          currently provided for evaluation and demonstration.
        </p>
        <p>
          If you use a chatbot on another company’s website, that company
          chooses its knowledge and receives feedback on its answers. Its own
          privacy notice also applies. Contact that website’s operator about how
          it uses your information.
        </p>
      </>
    ),
  },
  {
    id: "information",
    title: "Information we handle",
    content: (
      <ul>
        <li>
          <strong>Account information:</strong> your email address, display
          name, authentication information, and subscription status. Supabase
          handles authentication.
        </li>
        <li>
          <strong>Chatbot knowledge:</strong> uploaded files, file names,
          extracted text, indexed text sections, and numerical representations
          used to find relevant information. If you connect Google Drive, we
          also store an encrypted authorization token and import only files you
          select.
        </li>
        <li>
          <strong>Questions and feedback:</strong> questions submitted to an
          assistant and generated answers. Rating an answer saves the question,
          answer, rating, and any workspace review notes.
        </li>
        <li>
          <strong>Voice input:</strong> audio recorded after you choose the
          microphone and grant permission. Its transcription is placed in the
          message field for you to review before sending a question.
        </li>
        <li>
          <strong>Operational information:</strong> usage counts, request and
          error information, and technical information processed by our hosting
          and infrastructure providers.
        </li>
        <li>
          <strong>Billing information:</strong> Stripe customer and subscription
          references and status. Payment form details are handled by Stripe,
          rather than stored in Askumo’s database.
        </li>
      </ul>
    ),
  },
  {
    id: "purposes",
    title: "How information is used",
    content: (
      <p>
        We use this information to authenticate accounts, manage chatbots,
        process knowledge, generate and cite answers, transcribe voice input,
        show feedback, enforce plan limits, manage subscriptions, and diagnose
        failures. Askumo does not currently offer advertising or sell user
        information.
      </p>
    ),
  },
  {
    id: "ai",
    title: "AI processing",
    content: (
      <>
        <p>
          Askumo uses Google’s Gemini API. Knowledge text is sent for indexing;
          questions, recent conversation messages, relevant knowledge sections,
          file names, and response instructions are sent to generate answers.
          Voice recordings are sent for transcription.
        </p>
        <p>
          Google’s handling of this content depends on the service tier and
          applicable terms. Under its unpaid-service terms, submitted content
          and generated responses may be used to improve Google’s services and
          may be reviewed by people. Read the{" "}
          <a
            href="https://ai.google.dev/gemini-api/terms"
            rel="noreferrer"
            target="_blank"
          >
            Gemini API terms
          </a>{" "}
          for details and exceptions. Use sample or non-sensitive information in
          this evaluation environment.
        </p>
        <p>
          Askumo does not save voice recordings in its knowledge storage. This
          does not mean that an AI provider has no retention obligations or
          practices.
        </p>
      </>
    ),
  },
  {
    id: "publication",
    title: "Private files and published answers",
    content: (
      <>
        <p>
          Original knowledge files are accessible through the authenticated
          workspace. Publishing a chatbot lets visitors receive answers based on
          its knowledge, together with source names. The public profile also
          includes its name, welcome message, accent color, and suggested
          questions.
        </p>
        <p>
          Only publish knowledge you intend visitors to learn from. Keeping an
          original file private does not make information in a published
          assistant’s answers confidential. Unpublishing a chatbot prevents new
          public requests; it does not recall answers visitors already received.
        </p>
      </>
    ),
  },
  {
    id: "providers",
    title: "Service providers",
    content: (
      <>
        <p>
          Askumo relies on these services to operate. Information may be
          processed outside your country, subject to each provider’s terms and
          arrangements.
        </p>
        <ul>
          <li>
            <a
              href="https://supabase.com/privacy"
              rel="noreferrer"
              target="_blank"
            >
              Supabase
            </a>
            : authentication, database, and file storage.
          </li>
          <li>
            <a
              href="https://ai.google.dev/gemini-api/terms"
              rel="noreferrer"
              target="_blank"
            >
              Google Gemini
            </a>
            : indexing, answers, and voice transcription.
          </li>
          <li>
            <a
              href="https://developers.google.com/drive/api"
              rel="noreferrer"
              target="_blank"
            >
              Google Drive API
            </a>
            : authorization and retrieval of files you select to import.
          </li>
          <li>
            <a
              href="https://vercel.com/legal/privacy-notice"
              rel="noreferrer"
              target="_blank"
            >
              Vercel
            </a>
            : application hosting and request handling.
          </li>
          <li>
            <a
              href="https://stripe.com/privacy"
              rel="noreferrer"
              target="_blank"
            >
              Stripe
            </a>
            : checkout and subscription management. This environment uses Stripe
            test mode.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "storage",
    title: "Cookies and browser storage",
    content: (
      <p>
        Authentication cookies keep you signed in. Browser storage remembers the
        display theme, setup progress, and anonymous demo attempts. These are
        used for the app’s operation rather than advertising. Signing out ends
        the app session; clearing browser storage resets local preferences and
        may sign you out. Embedded third-party services can apply their own
        storage practices.
      </p>
    ),
  },
  {
    id: "retention",
    title: "Retention and deletion",
    content: (
      <>
        <p>
          Account details, chatbot settings, usage records, knowledge, and
          feedback remain in the service until removed or otherwise deleted.
          Askumo does not currently apply an automatic expiry period to all of
          these records or provide saved conversation history.
        </p>
        <p>
          Removing a source from Knowledge removes its stored file and indexed
          sections. It does not erase previously generated answers, saved
          feedback, or copies retained by visitors or service providers.
          Provider logs and backups follow their own retention practices.
        </p>
      </>
    ),
  },
  {
    id: "choices",
    title: "Your choices",
    content: (
      <>
        <p>
          You can change your display name and password in{" "}
          <Link href="/dashboard/account">Account settings</Link>, remove
          sources in Knowledge, and unpublish a chatbot from its installation
          page. Microphone access is optional and can be revoked in your
          browser.
        </p>
        <p>
          Depending on your location, you may have rights to access, correct,
          delete, or restrict use of personal information, or to complain to a
          relevant privacy authority. Full account deletion and data export are
          not currently available as self-service actions in this version.
        </p>
      </>
    ),
  },
  {
    id: "updates",
    title: "Policy updates",
    content: (
      <p>
        We may update this policy as the service changes. The date above
        identifies the current version. Review this page before providing new
        information, especially when adding knowledge or publishing a chatbot.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <PublicPage
      description="Understand what information is handled, where it goes, and which choices are available."
      eyebrow="Legal"
      title="Privacy Policy"
    >
      <LegalContent sections={sections} />
    </PublicPage>
  );
}
