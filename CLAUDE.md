## Stack
Next.js 16 (App Router, Turbopack, React Compiler) + React 19.2+ + TypeScript 6+ (strict) + Tailwind v4 + Zod v4 + Lucide
UI: Base UI (`@base-ui/react`) + shadcn/ui (Base Nova) + diceui + coss.ui
Package manager: pnpm

## CRITICAL
- **Base UI, NOT Radix.** Load skills before writing components: `coss-ui`, `base-ui`, `cn-class-organization`. Use `render` instead of `asChild`.
- **UI style contract** — Read `docs/ui/components.md` before creating/editing `components/ui/**` or composing UI from them. Canonical pattern: utility names, `cn()` layout, CVA usage, shell composition.
- **Visual system** — Read `DESIGN.md` before building any new page, screen, or feature surface. Defines look/feel, hierarchy, color/spacing/type tokens (values resolve in `styles/globals.css`).
- **Next.js 16 differs from training data.** Read `node_modules/next/dist/docs/` first.
- **Never run `pnpm dev`/`pnpm start`** — user runs dev server separately.
- **React Compiler handles memoization** — NO useMemo/useCallback/React.memo. Use useEffectEvent for stable effect handlers. Refs as props (no forwardRef).
- **PPR/Suspense** — wrap client components using uncached data in `<Suspense>` (auth state, viewport hooks, useSearchParams).

## Commands
`pnpm format` (format+typecheck) | `pnpm lint` (Ultracite/Biome) | `pnpm typecheck` | `pnpm build` | `pnpm shadcn`

## Conventions
- Imports: `~/` alias, direct only — NO barrel/index reexports
- Biome: double quotes, 2 spaces, 80 chars
- kebab-case files, PascalCase components, camelCase vars
- Derive types (Pick/Omit/Awaited) — never recreate. NO enums — use `as const`
- Env: `.env.local` validated via `@t3-oss/env-nextjs` in `env.ts`
- Tailwind v4 scale > arbitrary brackets — `max-h-65` not `max-h-[260px]` (px ÷ 4 = scale unit). Use `[…]` only for off-scale or non-spacing values (specific colors, calc, etc.).

## Utilities (use instead of raw alternatives)
`~/lib/cn` (class merging) | `~/utils/logger` (not console.log) | `~/utils/try-catch` (not try/catch) | `~/utils/errors` (getErrorMessage) | `~/components/fields` (FieldRoot, TextField, SelectField, etc. — RHF-bound wrappers built on Base UI Field)

## React Compiler — interior-mutability carve-out
Adopting TanStack Table/Virtual, react-hook-form, MobX, zustand, or @tanstack/react-query? Load the `react-compiler-carveout` skill. Lint guard at `pnpm lint` (script + config in `scripts/check-no-memo-carveout.*`).

## Behavior
- **Surgical edits** — every changed line traces to the request. No drive-by refactors, reformatting, or "improvements" to adjacent code. Match existing style even if you'd do it differently.
- **Orphan cleanup** — remove imports/vars/functions YOUR changes orphaned. Leave pre-existing dead code alone; mention it, don't delete.
- **Don't touch what you don't understand** — if you can't explain why a line/comment exists, leave it. Never delete/rewrite comments as "cleanup" side-effects.
- **Surface ambiguity + tradeoffs** — multiple interpretations → list them, don't pick silently. Non-trivial choices → state tradeoff (perf vs readability, flexibility vs scope) before coding. Simpler path exists → push back.
- **Restate goal before non-trivial work** — one line: "Goal: X. Success: Y." Catches misread requests before 500-line rabbit holes.
- **Line budget** — if implementation exceeds ~2x the obvious size, stop and ask: would a senior engineer call this overcomplicated? Rewrite before submitting.
- **Bug fixes: reproduce first** — write failing assertion/repro steps before the fix. No repro → no fix.
- **Self-review before "done"** — re-read diff as if reviewing a PR. Check: unrelated changes? orphaned code? speculative abstractions? assumptions not stated? State what was NOT verified (UI not browser-tested, edge case X untested, etc.). Typecheck/lint = code correctness, not feature correctness.
- **CODEX reviews every implementation** — after you finish, CODEX audits the diff. It catches sloppy cuts, lazy assumptions, and scope creep. Don't disappoint it. Raise your bar before submitting, not after feedback.
