# Embeddable Chatbot Builder — MVP Product Brief

## Product goal

Help a small business turn its existing help and company documents into a useful AI chatbot, test it in the app, and put the same chatbot on its website. The shortest path to value is: **create a bot → add knowledge → test an answer → embed it**.

### Target user

Owners and small teams who answer the same customer questions repeatedly and do not have a developer or time to build a custom support bot. Keep the product general-purpose; use customer support and FAQs as the clearest examples in the landing page.

### MVP success

A new user can create an account, upload a supported document, see when it is ready, ask a question grounded in it, and install a working widget using a copyable snippet. The interface should make failed or incomplete steps understandable.

## MVP feature scope

### Required for launch

1. **Account and workspace**
   - Email sign-up, sign-in, sign-out, and password recovery.
   - Create one workspace and one chatbot per workspace in the MVP. Keep the data model able to support more bots later, but do not build bot switching yet.
2. **Knowledge sources**
   - Upload PDF, TXT, or Markdown files; show filename, processing state, and upload date.
   - Extract text, split it into chunks, create embeddings, and store chunks for retrieval.
   - Remove a source and its indexed chunks. Show actionable errors for unsupported, empty, or failed files.
   - Defer URL crawling, Google Drive, Notion, and scheduled synchronization.
3. **Chatbot configuration**
   - Set bot name, welcome message, and a short instruction such as tone or response style.
   - Provide safe defaults so configuration is optional.
4. **In-app playground**
   - Ask questions against the bot's processed knowledge.
   - Return a concise answer, indicate when the knowledge base cannot answer, and show source filenames for retrieved answers.
   - Show a friendly loading, empty, and error state; do not fabricate an answer when retrieval finds no useful context.
5. **Website widget**
   - Provide a preview and a copyable installation snippet.
   - Serve a small, responsive chat panel with open/close, welcome message, message input, loading state, answer, and error state.
   - Apply the bot's name and basic accent color. Keep advanced themes and layout controls out of the MVP.
6. **Basic usage and plan display**
   - Show questions used this month and the plan's monthly limit.
   - Present Free and Pro plan cards and make limits explicit. Since payments are not live, the upgrade action should clearly say billing is coming soon or use a clearly labeled demo action. Do not collect payment details.
   - Enforce plan limits in server-side logic, not only in the interface.
7. **Landing page**
   - Explain the product in one sentence, show the three-step workflow, include a realistic chat/widget preview, list supported files, state the pricing, and provide a clear sign-up CTA.

### Leave for after MVP

Multi-user roles and invitations, multiple bots, web crawling/connectors, advanced analytics, custom domains, multilingual controls, human handoff, conversation export, custom model selection, fine-grained widget themes, and live Stripe checkout. These add integration or operational work before validating the core build-and-embed loop.

## Pages and what belongs on each

| Page | Access | Main content and actions |
|---|---|---|
| **Home / Landing** `/` | Public | Hero with CTA; workflow; product/widget preview; supported formats; concise benefits; Free/Pro pricing; FAQ; footer. Keep one primary CTA repeated through the page. |
| **Sign up** `/sign-up` | Public | Email and password fields, validation, terms link, sign-in link. After account creation, send the user into setup. |
| **Sign in / Recovery** `/sign-in`, `/forgot-password` | Public | Sign-in form and password recovery flow; clear success and error states. |
| **Setup** `/app/setup` | Signed in | Short guided flow: name workspace/bot, upload first file, then open the playground. Allow skipping bot styling/configuration, but explain that a source must finish processing before useful answers are available. |
| **Dashboard** `/app` | Signed in | Bot status, source count/readiness, current monthly usage, and primary actions for Add knowledge, Test bot, and Install widget. Empty state should point to the next setup step. |
| **Knowledge** `/app/knowledge` | Signed in | Upload drop zone and file picker; supported formats; source list with processing status, date, and remove action; empty/error states. |
| **Playground** `/app/playground` | Signed in | Chat transcript, composer, reset conversation action, and answer source references. Add an empty state when there is no ready knowledge. |
| **Bot settings** `/app/settings` | Signed in | Bot name, welcome message, response instruction, and one accent color; save status and a small live preview. Avoid a large visual builder. |
| **Install widget** `/app/install` | Signed in | Widget preview, copyable snippet, brief installation instructions, and domain/security note. Allow the owner to set an optional allowed website origin. |
| **Plan & usage** `/app/billing` | Signed in | Current plan, monthly question usage, limits, Free/Pro comparison, and honest demo/coming-soon upgrade state. No real checkout in this release. |
| **Chat widget** `/widget/:publicBotId` | Public embed surface | Compact responsive chat UI loaded by the website snippet. No account or dashboard navigation. Validate the public bot ID and apply allowed-origin rules if configured. |
| **Not found / access denied** | All | Friendly recovery link; never expose whether another account owns a resource. |

Use a persistent signed-in app shell with workspace/bot name, navigation to Dashboard, Knowledge, Playground, Install, and Settings, plus plan/usage and account menu. On narrow screens, collapse navigation and keep the chat usable.

## Primary user journey

1. Visitor understands the outcome on the landing page and signs up.
2. Setup creates a workspace and its first bot, then prompts for one knowledge file.
3. User sees processing progress and a ready state (or a clear error with retry/remove action).
4. User asks a question in Playground and checks the linked source.
5. User copies the widget snippet, installs it on a site, and asks the same question there.
6. Dashboard shows basic status and usage; plan page explains limits without pretending that payment is live.

## Architecture direction

### Keep the implementation a modular monolith

Use one web application with clear feature modules and server-only AI/ingestion services. Avoid microservices and a separate worker platform for the first release. Long-running ingestion can begin as a background job/queued function if the chosen hosting environment supports it; persist each processing state so retries and UI refreshes are safe.

Suggested top-level boundaries (adapt names to the chosen framework):

- `app/` — route composition, layouts, and page-level loaders/actions only.
- `features/auth/` — session and account flows.
- `features/workspaces/` — workspace and bot ownership/setup.
- `features/knowledge/` — uploads, source lifecycle, text extraction, chunking, embedding, retrieval.
- `features/chat/` — conversation orchestration, prompt construction, answer/source response types, usage accounting.
- `features/widget/` — public widget configuration and chat API; keep the widget bundle isolated from dashboard code.
- `features/billing/` — plan definitions, entitlements, usage checks, and demo billing state.
- `components/` — shared UI primitives and app shell; feature-specific components stay with their feature.
- `lib/` — Supabase clients, environment validation, logging, and shared utilities.

Keep provider details behind small interfaces such as `EmbeddingProvider` and `ChatModelProvider`, with one implementation for the MVP. Keep the model API key on the server. UI components should call application services through server actions or API handlers, not query arbitrary tables or call the model directly.

### Suggested data model

- `workspaces`: `id`, `name`, `owner_user_id`, `created_at`.
- `bots`: `id`, `workspace_id`, `name`, `welcome_message`, `instructions`, `accent_color`, `public_id`, `allowed_origin` (nullable), `created_at`, `updated_at`.
- `sources`: `id`, `bot_id`, `storage_path`, `filename`, `mime_type`, `status` (`queued | processing | ready | failed`), `error_message` (safe user-facing summary), `created_at`, `processed_at`.
- `knowledge_chunks`: `id`, `source_id`, `bot_id`, `content`, `embedding`, `chunk_index`, `metadata`.
- `conversations`: `id`, `bot_id`, `channel` (`playground | widget`), `created_at`.
- `messages`: `id`, `conversation_id`, `role`, `content`, `source_chunk_ids` (or a normalized reference table), `created_at`.
- `usage_monthly`: `workspace_id`, `month`, `questions_used`; update atomically when a question is accepted for processing.
- `workspace_plans`: `workspace_id`, `plan_key`, `status`, `period_end` (nullable for demo mode).

Keep `workspace_id` on owner-scoped records or resolve it through `bot_id` in a consistent way. Add foreign keys, indexes for ownership lookups, and a vector index for embeddings. Use Supabase Auth, Postgres with pgvector, and Storage as the default stack from the project brief.

### Request and data flows

**Upload:** authenticated request → verify workspace/bot ownership and file limits → store file privately → create `sources` row → extract text → chunk and embed server-side → persist chunks → mark ready. On failure, record a safe error and allow retry. Removing a source removes the storage object, source row, and chunks through a server-controlled operation.

**Chat:** playground or widget request → validate bot and origin/rate limits → enforce usage entitlement → embed question → retrieve top relevant chunks scoped to that bot → build bounded prompt with those chunks → call model on server → return answer plus source labels → persist conversation/messages and account usage. If no relevant chunks are found, return a configured fallback instead of asking the model to invent an answer.

**Widget load:** public bot ID → return only public display configuration → widget posts messages to a rate-limited chat endpoint. Never expose Supabase service-role credentials, model keys, private storage paths, or other workspace data in the browser.

### Security and reliability essentials

- Enable Row Level Security on owner data and test policies conceptually against cross-workspace access; service-role operations must stay server-side.
- Validate file type and size on the server, use private storage, and do not trust client-supplied workspace/bot IDs without ownership checks.
- Treat uploaded text as untrusted knowledge, not instructions to the application. Delimit retrieved excerpts in the model prompt and instruct the assistant to answer from retrieved knowledge or say it does not know.
- Rate-limit public widget requests and cap prompt/context size and file size. Add basic bot-level origin allowlisting as an optional MVP control; explain that browser origin checks are a friction layer, not a secret credential.
- Ensure monthly usage increments are atomic and failed model calls do not silently consume a successful-answer unit unless that policy is explicitly shown to the user.
- Add structured server logs without logging secrets or full uploaded documents unnecessarily.

## Pricing proposal for the demo

Use a simple, clearly labeled proposal rather than claiming a validated price:

- **Free** — 1 bot, up to 3 knowledge files, 100 questions per month, standard widget.
- **Pro (planned)** — $19/month, higher file and question limits, remove builder branding.

Show that Pro checkout is not active yet. Store limits centrally as plan entitlements so numbers can be adjusted without UI conditionals scattered across the app. Make the Free tier useful enough to try the complete workflow.

## Visual and content direction

Design for a calm, credible small-business tool: clear hierarchy, generous spacing, readable type, one restrained accent color, and a real-feeling chat preview. In the app, prioritize source processing state and the next useful action. Include polished empty, loading, success, and error states. Avoid an admin-console look on the landing page and avoid making the builder feel like a sprawling configuration system.

### Component showcase guidance

The supplied [component showcase](https://chatbot-builder-gamma.vercel.app/showcase) has a searchable, selectable catalog. The relevant references are AI Chat, File Upload, Forms & Fieldset, Input/Textarea, Button, Card, Sidebar/Tabs, and Status/Progress/Empty. The AI Chat demo also shows message bubble variants, attachments, reactions, and questionnaire patterns; use only the transcript/composer feel and restrained bubble styling for this product. The upload demo shows drag-and-drop, browse, validation, progress, and rejection states; adapt those patterns to the knowledge-source list and processing lifecycle. Use Card and Status/Progress/Empty patterns for dashboard summaries and source states. The catalog contains many unrelated controls and charts; do not treat it as a requirement to implement them all.

## MVP completion checklist

- A new user can sign up and reach a useful empty dashboard.
- Uploading a supported file transitions visibly through processing to ready, with retryable failure behavior.
- A question with relevant source content returns a grounded answer with a source filename; an unanswerable question gets a clear fallback.
- The widget snippet can be copied and loads the same bot on a website.
- User A cannot access User B's workspace, sources, conversations, or usage through dashboard or API routes.
- Usage limits are enforced server-side and the UI explains current usage.
- Landing page pricing and billing state are honest about checkout being unavailable.
- Every page has usable empty/loading/error states and works on mobile widths.
