# Embeddable Chatbot Builder

Build a chatbot from company knowledge, try it in the app, and embed it on a customer website. The product is aimed at companies that want their site visitors to get useful answers from the company’s own documents and knowledge.

> **Current state:** this repository is a starter template with a UI showcase. The chatbot builder is the planned MVP; its product workflows are not implemented yet. Treat the sections below as target requirements, not as a description of existing features.

## MVP

- A clear landing page describing the product, key features, and pricing.
- User authentication and an app for creating and managing a chatbot.
- Upload and manage company documents and knowledge, with visible processing and error states.
- Test configured chatbots in an in-app chat interface.
- Embed the chatbot widget on customer websites so their visitors can ask questions.
- Provide sensible pricing tiers and gated features. Use Stripe test mode or a clearly marked mock billing flow; the MVP must not make live charges.
- Deliver a functioning app with working core features; do not substitute static or success-only UI for unfinished core workflows.
- Keep the product focused, polished, responsive, accessible, and usable as a real-user MVP.

## Technology

- Next.js 16 (App Router, Turbopack, React Compiler), React 19.2+, TypeScript 6+ (strict), Tailwind CSS v4, Zod v4, and Lucide.
- UI: Base UI (`@base-ui/react`), shadcn/ui (Base Nova), diceui, and coss.ui.
- Supabase for Postgres, authentication, document storage, and vector search.
- Vercel for deployment.
- An AI API for chatbot responses; the provider is not fixed yet.
- pnpm.

See [AGENTS.md](./AGENTS.md) for implementation requirements, security expectations, and coding conventions. See [OVERVIEW.md](./OVERVIEW.md) for the original project brief.

## Local development

Requires Node.js and pnpm. Install dependencies and copy `.env.example` to `.env.local`, then set `NEXT_PUBLIC_BASE_URL` to `http://localhost:3111` and fill in any integration values required by `env.ts` and your branch.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3111](http://localhost:3111). The development script uses port `3111`.

Other project commands:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Supabase and deployment

Create/configure the Supabase project for database, Auth, Storage, and vector search as those workflows are implemented. Protect customer data with row-level policies and private storage access. Never put service-role or AI-provider secrets in client-side environment variables.

Deploy the Next.js app through Vercel and configure the required environment variables for each environment. Keep preview and production credentials separate. The exact variables depend on the Supabase and AI integrations added to the app; document them in `env.ts` and `.env.example` when introduced.

### Google Drive import

To enable user-selected Drive imports, create a Google Cloud project, enable
the Google Drive API and Picker API, and configure an OAuth web client. Add
`/api/integrations/google-drive/callback` under the app's base URL as an
authorized redirect URI, and add the base URL as an authorized JavaScript
origin. Configure the Google Picker app ID with the Cloud project number and
restrict the public Picker API key to the app's domains. The app requests the
narrow `drive.file` scope and imports only files the signed-in user chooses.

Set `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`,
`GOOGLE_DRIVE_PICKER_APP_ID`, and `NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY`. Generate
`GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY` with `openssl rand -base64 32`; keep it
stable across deployments so saved Drive connections remain readable. Apply
the `20261014000100_google_drive_sources.sql` migration. Imports are private
snapshots; they count toward the existing file limit and do not sync changes
from Drive automatically.

## Demo deliverable

Prefer a screen-share video with voiceover showing the main user journey. A written walkthrough with screenshots is also acceptable.
