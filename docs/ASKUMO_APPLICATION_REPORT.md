# Askumo — application and feature report

Updated: October 8, 2026

## Application links

- **Live application:** https://chatbot-builder-gamma.vercel.app/
- **Workspace:** https://chatbot-builder-gamma.vercel.app/dashboard
- **Repository:** https://github.com/artemmironchik/chatbot-builder
- **FAQ:** https://chatbot-builder-gamma.vercel.app/faq
- **Privacy Policy:** https://chatbot-builder-gamma.vercel.app/privacy-policy
- **Terms of Service:** https://chatbot-builder-gamma.vercel.app/terms-of-service

## What Askumo does

Askumo turns company documents into a customer support assistant that can be embedded on a website. A business uploads its knowledge, configures an assistant, checks its answers, and publishes a chat widget. Visitors can type questions or transcribe a voice message, receive streamed answers with citations, and rate or copy the response.

This version is an investor demonstration of a working AI application. It uses real Supabase authentication, storage and database operations, Gemini generation and retrieval, and Stripe **test** subscriptions. It is not a production launch, and checkout does not charge real money.

## Main customer journey

1. Try the floating assistant on the landing page.
2. Create an account or sign in. Selecting a paid plan before authentication preserves that selection afterward.
3. Create a chatbot from the workspace’s Create chatbot dialog.
4. Upload a PDF, TXT, MD, or Markdown source and wait for processing to finish.
5. Preview the source and ask realistic questions in Playground.
6. Configure its welcome message, appearance, and suggested questions.
7. Publish the assistant and copy its embed script into a website.
8. Review rated answers, improve the documents, and retest troublesome questions.

## Implemented features

### Public website

- Askumo branding, logo, and favicon.
- Landing page with product explanation, a three-step workflow, pricing, and account calls to action.
- Navigation reflects authentication: signed-in visitors see a dashboard action.
- One interactive demo launcher in the bottom-right corner. Anonymous visitors can send two questions; the third attempt presents sign-in/account creation actions.
- A shared footer links product information, FAQ, account actions, and policies.
- Responsive FAQ with categorized, expandable answers covering setup, sources, answers, widget installation, voice, billing, and privacy.
- Privacy and terms pages with section navigation and service-specific copy.
- Support for embedding an owner-supplied Loom recording or a video URL on the landing. **The final demo recording is pending; no generated replacement video is published.**

### Authentication and account

- Email/password sign-up, sign-in, and sign-out.
- Credentials are submitted through POST rather than URL query parameters.
- Protected dashboard routes and authenticated management APIs.
- Display-name editing and password change that verifies the current password.
- Profile information and sign-out at the bottom of workspace navigation; mobile navigation uses an animated menu.
- Centered workspace loading state with a custom cube animation.

### Chatbot management

- Create chatbots through a modal rather than a form hidden below the list.
- Compact, searchable bot list and selection of the active chatbot.
- Overview information, account usage, and a plan link to billing.
- Onboarding steps in the workspace sidebar: create a bot, upload knowledge, try a question, and publish.
- Multiple chatbots on Pro, with independent knowledge and configuration.

### Knowledge sources

- PDF, TXT, MD, and Markdown uploads, limited to **3 MiB per file**.
- Private originals in Supabase Storage.
- Text extraction, chunking, Gemini embeddings, and indexing for retrieval.
- Processing status, failure messages, retry, and source removal.
- Source preview in a modal, with an Open original link aligned beside the privacy description.
- Search, document-type filters, date/size sorting, and pagination.
- Removing a source removes its stored file and indexed sections. Already generated answers and saved feedback are not automatically erased.

### Conversation and answers

- A full-width Playground aligned with the page heading.
- Streamed replies, supporting source citations, copy, and helpful/unhelpful ratings.
- Natural greetings, thanks, empathy, and clarification; small talk does not require a matching document.
- Up to eight recent conversation messages provide follow-up context, with server-side role, length, and count validation. Recent user questions also help retrieval understand references such as “that clock.”
- Company facts must come from current knowledge sources. When information is missing, the assistant says so and can offer a useful next question.
- Recent messages are context, not trusted evidence or system instructions. The assistant is instructed not to invent policies, contacts, or actions such as processing a refund.
- New-conversation reset. Full conversation history is not saved as an account feature; ratings do save the associated question and answer.

### Voice input

- Microphone and send controls inside the message field.
- Up to 30 seconds of recording, with an audio payload limit of 1 MB.
- Gemini transcription places text in the composer for review/editing before sending.
- Browser microphone permission is required. Audio is not stored as a knowledge file.

### Feedback workflow

- Attention/helpful/reviewed filters and compact tab counts.
- Saved question, answer, rating, and review notes.
- Mark reviewed, reopen, and retest a question in Playground.
- Feedback helps identify which documents need improvement. Ratings do not automatically retrain the model or rewrite knowledge.

### Settings and website widget

- Chatbot name, description, welcome message, response style, and accent color.
- Up to three optional suggested questions, limited to 120 characters each, with live preview and persistent storage.
- Suggested questions appear as right-aligned options inside the chat; selecting one sends it.
- Compact widget composer that grows with typed content and retains microphone/send controls.
- Publish/unpublish control, copyable installation script, and a direct assistant link.
- The external loader mounts an isolated widget panel. Only published bots can serve public chat requests.
- Original documents remain private; publishing intentionally exposes answers derived from the bot’s knowledge and source names.
- Settings save confirmation disappears after three seconds; settings errors use toasts.

### Pricing and billing

| Plan | Displayed monthly price | Chatbots | Knowledge files | Questions per month |
| --- | ---: | ---: | ---: | ---: |
| Free | $0 | 1 | 3 | 100 |
| Starter | $9 | 1 | 10 | 500 |
| Pro | $19 | 3 | 30 | 2,000 |

All plans include the widget, voice input, citations, and answer feedback. File and question limits are shared across the account, rather than multiplied per bot. Monthly question usage is measured by calendar month in UTC. Each file has its own 3 MiB cap.

- Server/database enforcement of plan limits.
- Real Stripe test checkout and subscription portal.
- Current plan is highlighted. Subscription management opens in a separate tab, and returning clears the loading state.
- Signed webhook synchronization updates account subscription state.
- Upgrade, plan changes, cancellation at period end, and renewal were exercised in the Stripe sandbox.
- Downgrades preserve existing content while restricting additions above the new limits.

## Page map

| Page | Route | Main purpose |
| --- | --- | --- |
| Landing | `/` | Explain Askumo, show pricing, try the live demo |
| Sign in / Sign up | `/sign-in`, `/sign-up` | Authenticate and continue a selected plan |
| Overview | `/dashboard` | Search/create bots, select a bot, see usage |
| Knowledge | `/dashboard/[botId]/knowledge` | Upload, manage, and preview sources |
| Playground | `/dashboard/[botId]/playground` | Test conversations against ready knowledge |
| Feedback | `/dashboard/[botId]/feedback` | Review ratings, add notes, and retest |
| Settings | `/dashboard/[botId]/settings` | Configure an individual assistant |
| Install widget | `/dashboard/[botId]/install` | Publish and obtain embed code |
| Plan and billing | `/dashboard/billing` | Compare plans and manage test subscriptions |
| Account | `/dashboard/account` | Change display name and password |
| Public assistant | `/widget/[botId]` | Public chat for a published chatbot |
| FAQ | `/faq` | Explain product workflows and limits |
| Privacy / Terms | `/privacy-policy`, `/terms-of-service` | Describe processing and usage expectations |

The component showcase route has been removed from the product. Legacy `/app` URLs redirect to the dashboard.

## Technical structure

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind, and existing Base UI/COSS components.
- **Backend:** Next.js route handlers and server modules for authentication, ownership, document processing, retrieval, feedback, and billing.
- **Data platform:** Supabase Auth, Postgres, private Storage, pgvector search, and row-level security.
- **AI:** Vercel AI SDK with Google Gemini for embeddings, streamed answers, and transcription.
- **Payments:** Stripe test products, checkout, portal, and signed webhook processing.
- **Hosting:** Vercel. Uncached workspace data is isolated behind Suspense boundaries for Cache Components compatibility.

Core responsibilities are separated into `lib/supabase`, `lib/bots`, `lib/knowledge`, `lib/chat`, `lib/ai`, and `lib/billing`. Page composition and interaction components live under `app` and `components`. Supabase schema and policy changes are versioned under `supabase/migrations`.

Management access checks both authentication and ownership. Public retrieval remains scoped to one published bot. Provider and payment secrets remain on the server. Uploaded content, retrieved text, and submitted history are treated as untrusted input.

## Verification and remaining work

Formatting, lint, typecheck, and production builds passed for the latest application changes. Browser checks covered uploads, indexing, preview, settings persistence, cited streaming, ratings and feedback review, bot search/create, responsive navigation, anonymous route protection, and the landing demo gate. The conversational fix was checked with a greeting, a cited return-policy answer, a contextual follow-up, and a request for an unsupported shipping policy.

Remaining items should be distinguished from completed features:

- **Owner recording:** add the supplied silent widget showcase to the landing page once recorded.
- **Operational billing:** the Stripe webhook is currently configured to the development ngrok endpoint and depends on that tunnel. Move it to the deployed app before relying on unattended hosted billing demonstrations.
- **Public response style:** custom response instructions are applied in Playground; the public widget currently uses its default support style.
- **Browser checks:** actual microphone recording, embedding on an unrelated website, and an actual account password change still need end-to-end verification. Synthetic transcription and the visible widget were checked.
- **Policies:** operator identity and a contact email still need owner input. No jurisdiction or contact details have been invented.
- **Reported crash:** the original “Map maximum size exceeded” stack is unavailable; its cause has not been established or demonstrated as fixed.
- **Usage/cost:** provider free tiers and quotas can interrupt the demonstration. AI responses can still be wrong despite grounding instructions.
- **Future account features:** self-service account deletion/export, password recovery, bot deletion, team roles, saved conversation history, website crawling, and a real human handoff are not implemented.

## Questions for a product reviewer

1. Does the landing page make the value clear enough to try the widget?
2. Which first-time setup step feels confusing or unnecessary?
3. Does the assistant’s conversational tone feel helpful while keeping company facts accurate?
4. Does feedback give a business owner enough information to improve answers?
5. Are Free, Starter, and Pro differentiated clearly for a small business?
6. What is the single most valuable addition after this demo: conversation analytics, website ingestion, human handoff, or an integration?
7. Which current limitation would prevent you from demonstrating or buying the product?

Please separate issues with the current workflow from additional feature ideas, and rank suggestions by customer impact and effort.
