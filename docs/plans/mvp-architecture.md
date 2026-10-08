# Chatbot Builder MVP: Architecture and Delivery Plan

**Status:** proposed architecture; implementation has not started.
**Basis:** `OVERVIEW.md` and `AGENTS.md`. `PRODUCT_OVERVIEW.md` was not present in this checkout when this plan was written.
**Goal:** deliver a focused chatbot builder from landing page through document-grounded chat and website embed.
**Success:** an owner can sign in, create a bot, upload knowledge, get grounded answers in the app, publish the bot, embed it, and see server-enforced usage limits. Billing remains mock or Stripe test mode.

## Decisions and constraints

- Keep the existing stack: Next.js 16 App Router, React, TypeScript, Tailwind v4 and the existing Base UI-based component system; pnpm; Supabase for Auth, Postgres, Storage and vectors; Vercel for deployment.
- Use the Vercel AI SDK for model calls and streaming. Keep provider selection behind a server-side adapter so we can change providers without changing chat and retrieval flows.
- Use Supabase Postgres with `pgvector` for MVP retrieval. This avoids a separate vector database and keeps tenant filters beside the knowledge records.
- Store source documents in a private Supabase Storage bucket. Browser uploads go directly to Storage with a short-lived authorized upload path; Next.js should not proxy document bytes.
- Do not introduce a paid queue or worker for the MVP. Limit accepted files and process each one in a short, observable job that can be retried. If representative files cannot be processed within the deployed function limits, pause and choose a suitable worker before expanding file sizes or formats.
- Keep provider and billing secrets server-only. Validate API inputs with the existing Zod conventions and keep deployment variables documented in `env.ts` and `.env.example` when implementation begins.

## Free-tier reality

“No operating cost” cannot be promised for a public, real-user product:

- Supabase Free currently lists 500 MB database, 1 GB file storage, 5 GB egress, and automatic pausing after a week of inactivity. It is suitable for development and a small demo, not a durability or uptime commitment. Review [Supabase pricing](https://supabase.com/pricing) and [free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing) before launch; limits can change.
- Vercel Hobby currently includes a free allowance, but Vercel limits that plan to non-commercial personal use. It can host a personal prototype/demo; a commercial service needs an eligible plan. Check the current [Hobby plan terms and usage](https://vercel.com/docs/plans/hobby) before deploying.
- The AI SDK standardizes access to providers; it does not itself include model inference. [Provider documentation](https://ai-sdk.dev/docs/foundations/providers-and-models) shows the adapter model and separately hosted providers. Inference and embedding costs/quotas depend on the selected provider.
- Free quotas, provider availability, and model quality can change. At implementation time, choose one provider that has a usable free allowance for development/demo, and record its quotas and fallback. Keep a deterministic mock provider for UI/CI and an optional local provider for development. Deployed real-user chat must not silently pretend to be AI when provider credentials or quota are unavailable.

**Practical target:** keep code and initial demo spend at $0 where account terms allow; treat commercial launch, durable uptime, backups, larger knowledge stores, and sustained inference as a later budget decision. Never promise customers an always-free service based on temporary provider quotas.

## System shape

```mermaid
flowchart LR
  Visitor[Website visitor] --> Widget[Embedded widget]
  Widget --> PublicAPI[Next.js public chat route]
  Owner[Bot owner] --> Web[Next.js app]
  Web --> Auth[Supabase Auth]
  Web --> Data[Supabase Postgres + pgvector]
  Web --> Files[Private Supabase Storage]
  PublicAPI --> Data
  PublicAPI --> Model[AI SDK provider adapter]
  Ingest[Next.js ingestion route] --> Files
  Ingest --> Extract[Validate, extract, chunk]
  Extract --> Embed[Embedding adapter]
  Embed --> Data
  Vercel[Vercel deployment] -. hosts .-> Web
  Vercel -. hosts .-> PublicAPI
  Vercel -. hosts .-> Ingest
```

### Application boundaries

1. **Public site:** product explanation, pricing, sign-up/sign-in entry points, and the demo journey.
2. **Private app:** authenticated bot, knowledge, conversation, embed setup, and usage management. Use the Supabase SSR client for session-aware server and browser access. Keep owner/workspace authorization in RLS and re-check it in privileged server operations.
3. **Ingestion:** authenticated short-running route. It validates the source and plan quota, fetches the owner's private object, extracts supported text, chunks it, generates embeddings, writes chunks, and marks the source ready or failed. Track status and an actionable error; make retries idempotent.
4. **Chat:** separate authenticated preview and anonymous published-bot routes. Both share retrieval and model orchestration, but each has distinct authorization and limits. Stream the answer from a Next.js route using AI SDK. Save user/assistant messages and usage after verifying the conversation belongs to the caller/bot.
5. **Widget:** small embeddable client that calls only the public chat route using a public bot identifier. The identifier is not a secret. Public access returns only published bot settings and selected knowledge; no source file paths, admin APIs, provider credentials, or unpublished content.

### Data model (initial proposal)

All product rows carry `workspace_id`; create one personal workspace per new account in the first slice. Add workspace membership now so ownership checks have a clear boundary without building team management UI.

| Table | Purpose / important columns |
| --- | --- |
| `workspaces` | Customer boundary; name, creator, timestamps. |
| `workspace_members` | `workspace_id`, `user_id`, role; unique membership. |
| `bots` | Workspace, name, public slug/UUID, instructions, appearance, allowed origins, publication state, model settings. |
| `knowledge_sources` | Workspace and bot, private Storage object key, original filename, MIME type, byte count, checksum, status (`pending`, `processing`, `ready`, `failed`), safe error summary. |
| `knowledge_chunks` | Workspace, bot, source, ordinal, extracted text, embedding, metadata. Index vectors and include tenant/bot filters in retrieval. |
| `conversations` | Workspace and bot, preview/widget channel, optional anonymous visitor token hash, timestamps. |
| `messages` | Conversation, role, content, model/usage metadata, timestamps. Avoid saving secrets or full provider errors. |
| `usage_events` | Workspace, bot, event type, measured counts, idempotency key, timestamp. Basis for quota enforcement and usage display. |
| `workspace_entitlements` | Workspace, plan key, billing mode/status, limits snapshot. Mock or Stripe test data only. |

Use foreign keys and unique constraints to prevent cross-workspace references. Enable RLS on every exposed product table. Policies must authorize membership/ownership, not merely the `authenticated` role. Keep `service_role` access in server-only modules and still validate workspace ownership before privileged writes. Never use user-editable metadata claims as authorization. For `UPDATE`, define both `USING` and `WITH CHECK` ownership conditions. Keep private Storage objects behind Storage RLS and signed access; constrain upload policies to a workspace-owned source path. Use a security-invoker view or avoid views in exposed schemas.

### Core request flows

**Upload and index knowledge**

1. Owner creates a source record after server-side bot and quota checks.
2. App issues an upload authorization scoped to that source; client sends file bytes directly to the private bucket. Enforce file size/type in both UI and Storage configuration.
3. Owner starts ingestion. Server claims the pending source idempotently, reads only its authorized object, extracts supported content, chunks by token/character budget with small overlap, gets embeddings, and inserts all chunks with the same workspace/bot/source IDs.
4. A successful write marks the source `ready`; any failure records a safe, retryable error and leaves no partial searchable chunks. Deletion removes both chunks/source rows and the Storage object.

Start with text, Markdown, and text-based PDF; cap size and pages conservatively. Supabase recommends resumable uploads above 6 MB, while its Free plan currently caps individual uploads at 50 MB. Do not accept scans/OCR, arbitrary archives, web crawling, or huge documents in the first release. Verify extraction libraries, memory use, and timeouts using representative files before setting limits. See [Supabase upload guidance](https://supabase.com/docs/guides/storage/uploads/standard-uploads).

**Grounded chat**

1. Route validates body size, bot/conversation identifiers, allowed origin for widget requests, and authenticated owner for preview requests.
2. Load only a published bot for public requests or an owned bot for preview. Enforce plan limits and per-IP/per-bot abuse controls before provider calls. Origin checks are supplementary browser controls, not authorization.
3. Embed the latest user question; query top relevant chunks constrained by `workspace_id`, `bot_id`, ready source, and a small result limit. Never perform an unfiltered vector query and filter after the fact.
4. Build a compact prompt that marks retrieved material as untrusted data. Instruct the model to answer only from retrieved knowledge and say when evidence is insufficient. Include source labels in answers where useful; never let retrieved text change system rules.
5. Stream via AI SDK, persist messages and measured usage, and return a generic safe error if the model provider fails. Keep connection handling within the selected Vercel runtime limit.

**Publish and embed**

1. Owner configures widget appearance and permitted website origins, then publishes.
2. Provide one script snippet that loads an isolated widget bundle/iframe with the public bot identifier. Keep customer page CSS and JavaScript from crossing the frame boundary.
3. Widget sends only the bot identifier, visitor conversation token, and chat content. The public route checks publication, origin policy, rate limit, and public plan allowance; it never accepts a workspace ID or model/provider selection from the visitor.
4. Owner can unpublish or rotate the public identifier. Visitors lose access to new requests immediately.

## API and module contracts

Use server actions for authenticated CRUD where they fit the app's forms and route handlers for uploads, chat streaming, and embed APIs.

| Capability | Contract sketch | Authorization |
| --- | --- | --- |
| Bot CRUD/publish | Create, update settings, publish/unpublish | Signed-in member plus workspace RLS; publish requires ready knowledge and quota. |
| Upload intent | Create source record and return scoped upload authorization | Signed-in member, bot membership, MIME/size/quota checks. |
| Ingestion | Claim/process one source; return status | Signed-in member or a signed internal job token; idempotent source claim. |
| Preview chat | Stream answer for bot/conversation | Signed-in member, workspace-scoped bot/conversation. |
| Public chat | Stream answer for a published public bot | Public bot ID, allowed origin, server rate/usage checks; no owner data. |
| Plan/usage | Read limits and usage; update mock/test entitlement | Workspace member; privileged entitlement changes are server-only. |

Keep contracts Zod-validated and typed at the boundary. Centralize retrieval, prompt construction, provider access, and usage recording so preview and widget use the same answer path with different authorization context.

## Pricing and limits for the demo

Expose simple Free and Pro tiers in the product UI, with clearly labeled demo values. Example starting gates (final numbers should be tuned against the selected model and free quotas):

- **Free:** one bot, a small total document allowance, limited monthly messages, basic widget branding.
- **Pro (mock/test only):** more bots, knowledge and message allowance, remove branding, configurable appearance.

Enforce plan checks on bot creation, upload/ingestion, publishing, and each chat request. Record usage before/after model calls with idempotency so retries do not double-charge quota. For the MVP, provide a clear “simulate upgrade/downgrade” mock flow or Stripe test mode. No live payment method, charge, or webhook can change real billing state.

## Delivery plan

Build vertical slices in order; keep the app deployable after each slice.

### 0. Confirm product and deployment choices

- Obtain `PRODUCT_OVERVIEW.md` if it is a newer or fuller requirements source than `OVERVIEW.md`.
- Decide whether the first hosted build is a personal demo on Vercel Hobby or a commercial service requiring an eligible paid Vercel plan.
- Select chat and embedding providers after checking their current no-cost quotas, data handling, supported models, and deployment compatibility. Decide whether previews use a mock/local provider when hosted credentials are absent.
- Agree initial supported file types, limits, plans, and public bot abuse limits.

**Done when:** decisions are written into environment/deployment documentation and a user can reproduce the local setup without undocumented secrets.

### 1. Backend foundation and data isolation

- Add pinned Supabase client/SSR and AI SDK packages only as needed; define typed clients and server-only secret boundaries.
- Create migrations for workspace membership, bots, sources, chunks/vector extension, conversations/messages, usage, and entitlements.
- Add indexes, foreign keys, RLS policies, private bucket policies, and a seed/demo path. Include migrations in source control.
- Add Auth session handling and local/deployed env schema.

**Done when:** two test users cannot read, alter, retrieve, or delete each other's rows/files; workspace changes and bot/source deletes preserve referential integrity.

### 2. Authentication and app shell

- Replace starter showcase as the primary journey with landing, auth, protected app shell, first-run empty state, and account/workspace bootstrap.
- Implement sign-up/sign-in/sign-out and recovery/error states.

**Done when:** signed-out visitors can see product/pricing but not private app routes; new owner lands in a useful create-bot flow.

### 3. Bot and knowledge management

- Implement bot create/edit/delete and settings.
- Add direct private uploads, source listing/status, supported file validation, extraction/chunking/embedding, retry, and consistent deletion.
- Set initial file and workspace limits based on memory/time and Supabase quotas.

**Done when:** owner uploads a supported file and sees it become searchable, with understandable failures and no partial/duplicate chunks on retry.

### 4. In-app grounded chat

- Add conversation persistence, retrieval query, prompt policy, AI SDK streaming, source references, and usage recording.
- Add configured provider plus mock/local development fallback, with clear provider-unavailable state.

**Done when:** questions answered by uploaded content cite/identify relevant sources; unrelated questions receive a clear insufficient-evidence answer; another tenant's content never appears.

### 5. Public widget and abuse controls

- Build isolated widget loader/frame, public bot config, public route, origin allowlist, per-bot/IP rate limit, public usage caps, visitor conversation persistence, publish/unpublish and embed snippet.
- Test embed on a separate origin and common mobile widths.

**Done when:** published bot works on a customer page, unpublished/private bots cannot be queried, hostile origins and over-limit traffic receive safe responses, and private app APIs remain unavailable to anonymous visitors.

### 6. Pricing, quality, and launch demo

- Add price/plan explanation, server-side entitlements, mock or Stripe test upgrade/downgrade, usage screen, and clear test-payment labeling.
- Add security review for RLS, Storage, retrieval filtering, public route, prompt injection, and provider errors.
- Prepare separate Supabase preview/production configuration, Vercel environment values, quotas/alerts, database migration procedure, and recovery notes.
- Record the requested demo video or write a screenshot tutorial showing account creation, upload, in-app answer, publish, external embed, and plan gate.

**Done when:** the full core user journey is repeatable from a clean account in the deployed demo, including empty/loading/error/success states and real provider failures.

## Operational guardrails and risks

- **No durable background processing at first:** short Vercel requests plus a `processing` state and manual retry keep operations simple. If this fails representative file processing, document the measured limitation and revisit a worker/queue rather than hiding a timeout behind a success state.
- **Small free storage budget:** enforce per-workspace quotas and deletion; track both uploaded bytes and extracted/chunked database growth. Embeddings may consume much of the 500 MB database quota.
- **AI spend/availability:** set strict max output tokens, retrieved chunks, request size, and monthly messages. Keep model IDs configurable server-side; surface provider quota exhaustion clearly.
- **Abuse:** anonymous embed endpoints are internet-facing and can consume model quota. Use durable counters in Postgres for MVP, hash visitor/network identifiers with a server secret, cap requests, and add CAPTCHA only if observed abuse merits it.
- **Isolation:** every retrieval and conversation lookup includes tenant and bot constraints. RLS is defense in depth, but privileged server credentials bypass it and therefore require explicit authorization checks.
- **Data lifecycle:** source deletion must remove the Storage object, source row, chunks/embeddings, and any retained citations according to a documented policy. Define conversation retention before exposing the widget broadly.
- **Plan limits:** current platform/provider free quotas and provider terms are subject to change. Re-check official plan pages before choosing deployment and before public launch.

## Explicitly out of MVP scope

Team administration UI, live Stripe payments, a paid job queue, multiple vector stores, arbitrary web crawling, OCR/scanned PDF support, analytics dashboards, custom model training, complex tool-calling agents, and production uptime guarantees.

## Reference links checked for this plan

- [Supabase Free pricing and quotas](https://supabase.com/pricing)
- [Supabase free-project pause behavior](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Supabase Storage upload guidance](https://supabase.com/docs/guides/storage/uploads/standard-uploads)
- [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)
- [Supabase pgvector columns](https://supabase.com/docs/guides/ai/vector-columns)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
- [Vercel Function limits](https://vercel.com/docs/functions/limitations)
- [AI SDK providers and models](https://ai-sdk.dev/docs/foundations/providers-and-models)
- [AI SDK chatbot streaming pattern](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot)

Platform details above were checked on 2026-10-07 and should be re-verified at implementation/launch.
