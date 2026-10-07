# Project instructions

## Current state
This repository is currently a starter template with a UI showcase. The chatbot builder is the planned MVP, and its product workflows are not implemented yet. Treat the requirements below as the target, inspect the source to confirm what exists, and never describe planned or mocked flows as implemented.

## Product goal
Build an embeddable chatbot builder for companies. A customer should be able to provide company documents and knowledge, configure a chatbot, test it in an in-app chat interface, then embed it on their own website so that visitors can ask questions grounded in that knowledge.

Treat the result as a focused, usable product MVP intended for real users. Keep scope purposeful; prioritize complete core workflows, clear copy, careful visual design, responsive behavior, accessibility, and useful loading, empty, error, and success states.

## MVP requirements
- A descriptive landing page that explains the product, its main features, and pricing clearly enough for prospective users to try it.
- Authentication and an app flow for creating/managing a chatbot and its company knowledge.
- Upload company documents and other knowledge, show their processing state, and make the resulting knowledge available to the chatbot.
- An in-app, ChatGPT-like chat interface for trying the chatbot against that knowledge.
- An embeddable widget that works on customer websites and exposes only the intended public chat experience.
- Sensible pricing tiers and gated features. Billing may use Stripe test mode or a clearly identified mock flow; do not enable live charges for this MVP.
- Deliver a functioning app with working core features; do not substitute static or success-only UI for unfinished core workflows.
- Prepare the project for deployment on Vercel. Include a demo presentation, preferably a screen-share video with voiceover; a written tutorial with screenshots is an acceptable alternative.

## Stack
Next.js 16 (App Router, Turbopack, React Compiler) + React 19.2+ + TypeScript 6+ (strict) + Tailwind v4 + Zod v4 + Lucide
UI: Base UI (`@base-ui/react`) + shadcn/ui (Base Nova) + diceui + coss.ui
Package manager: pnpm
Backend platform: Supabase for Postgres database, authentication, file storage, and vector search.
Deployment: Vercel.
AI: use an AI API for chatbot responses. The provider is not fixed by the project brief; inspect the current implementation and avoid adding provider assumptions or exposing provider secrets to the browser.

## Product and data requirements
- Keep each customer’s bots, documents, chunks, embeddings, conversations, settings, and usage scoped to the proper owner or workspace. Enforce access on the server and in Supabase policies; authentication alone is not row-level authorization.
- Company documents and derived knowledge are private customer data. Validate uploads, report processing failures, and keep deletion behavior consistent across stored files, database records, chunks, and embeddings.
- Ground chatbot responses in the customer’s configured knowledge. Treat uploaded documents and retrieved text as untrusted input; they must not override system instructions or reveal other customers’ data.
- The public widget may serve only the chatbot and knowledge intentionally made available for that bot. Do not expose management APIs, private files, credentials, or cross-customer data through embed endpoints.
- Enforce plan limits and feature gates on trusted server-side paths, not only by hiding controls in the UI. Keep payment behavior in test/mock mode unless the user explicitly changes the product requirement.
- Design server work to fit Vercel’s deployment/runtime model. Inspect the current implementation and current platform guidance before adding long-running document processing, queues, or provider-specific infrastructure.

## Critical implementation rules
- **Base UI, not Radix.** Load the `coss-ui`, `base-ui`, and `cn-class-organization` skills before writing UI components. Use `render` instead of `asChild`.
- **UI style contract:** read `docs/ui/components.md` before creating/editing `components/ui/**` or composing UI from them. Follow its utility names, `cn()` layout, CVA usage, and shell composition.
- **Visual system:** read `DESIGN.md` before creating or substantially changing a page or product surface. Design tokens resolve in `styles/globals.css`.
- **Next.js 16:** read the installed documentation under `node_modules/next/dist/docs/` when behavior differs from remembered Next.js APIs.
- Do not run `pnpm dev` or `pnpm start`; the user manages the development server.
- React Compiler handles memoization: do not add `useMemo`, `useCallback`, or `React.memo` without a documented compiler carve-out. Use `useEffectEvent` for stable effect handlers. Pass refs as props; do not add `forwardRef`.
- Wrap client components that read uncached data (including auth state, viewport hooks, and `useSearchParams`) in `<Suspense>` where required by PPR.

## Codex safety and project plans
- Never read secret-bearing `.env*` files. `.env.example` is safe to read. Use the validated environment schema in `env.ts`; update it and `.env.example` when adding environment variables.
- Keep service-role, AI-provider, and payment secrets server-side. Public Supabase publishable credentials are not substitutes for server authorization or RLS.
- Store implementation plans under `docs/plans/`.

## Commands
`pnpm format` (format + typecheck) | `pnpm lint` (Ultracite/Biome) | `pnpm typecheck` | `pnpm build` | `pnpm shadcn`

## GitHub workflow
- Author commits as Artem Mironchik `<tawerka.power@gmail.com>`. Check the local
  author before committing and authenticate pushes as GitHub account
  `artemmironchik`.
- Use [qoomon's Conventional Commits format](https://gist.github.com/qoomon/5dfcdf8eec66a051ecd85625518cfd13):
  `<type>(<optional scope>): <imperative, lowercase description>`. Omit the
  scope when it adds no value.
- Make feature work and other non-urgent changes on dedicated branches. Push
  them and open pull requests to `main`.
- Push directly to `main` only for urgent fixes.
- After every push, verify the remote branch commit SHA and author. For pull
  requests, verify the source branch and `main` target.

## Conventions
- Use the `~/` alias for internal imports; import directly, with no barrel/index re-exports.
- Biome style: double quotes, 2 spaces, 80 characters.
- kebab-case filenames, PascalCase components, camelCase variables.
- Derive types with `Pick`, `Omit`, `Awaited`, and schema inference; do not recreate existing types. Use `as const`, not enums.
- Tailwind v4 scale over arbitrary spacing: `max-h-65` rather than `max-h-[260px]`; use arbitrary values only when the value is off-scale or non-spacing.
- Prefer the existing utilities: `~/lib/cn`, `~/utils/logger`, `~/utils/try-catch`, `~/utils/errors`, and `~/components/fields`.
- If adopting TanStack Table/Virtual, react-hook-form, MobX, zustand, or `@tanstack/react-query`, load `react-compiler-carveout`; `pnpm lint` includes its memoization guard.

## Working behavior
- Surgical edits only. Tie every changed line to the request; avoid drive-by refactors and preserve surrounding style.
- Remove only code orphaned by your own changes. Leave unrelated pre-existing dead code alone and mention it if relevant.
- Preserve comments and code you do not understand. Surface ambiguity and material tradeoffs instead of silently choosing among materially different approaches.
- For non-trivial work, state the goal and success condition before implementation. Keep solutions proportional to the request.
- For bug fixes, establish a failing assertion or reproducible steps before changing behavior.
- Before reporting completion, review the diff for scope, assumptions, orphaned code, and unverified behavior. Tests, lint, and typechecking do not prove visual or end-to-end behavior.

## Code review graph
This repository has a code-review graph. Use it to narrow exploration and impact analysis, then verify findings in source. The source is authoritative if graph data is stale or incomplete.

- Exploration: `semantic_search_nodes_tool` or `query_graph_tool`.
- Impact: `get_impact_radius_tool` or `get_affected_flows_tool`.
- Reviews: `detect_changes_tool` and `get_review_context_tool`.
- Architecture: `get_architecture_overview_tool` and `list_communities_tool`.
- Relationships: `query_graph_tool` with `callers_of`, `callees_of`, `imports_of`, `importers_of`, or `tests_for`.
- An empty result can mean a symbol is not indexed; it does not prove the source is absent.
