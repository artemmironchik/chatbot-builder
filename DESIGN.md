---
version: alpha
name: Next 16 Template
description: Neutral monochrome template aesthetic — OKLCH-derived zinc surfaces, Base UI primitives, Tailwind v4 semantic tokens, Geist + Lora type pairing. This file documents intent; values resolve in styles/globals.css.

# Source of truth — edit these to rebrand. DO NOT duplicate hex/OKLCH here.
sources:
  tokens: styles/globals.css         # @theme inline + :root / .dark blocks
  fonts: styles/fonts.ts             # Geist Sans/Mono (local), Lora (Google)
  components: docs/ui/components.md  # Full inventory + import paths + conflict rules
  style-contract: CLAUDE.md          # § "UI style contract"

colors:
  # Semantic — every role resolves per-mode in :root / .dark of globals.css.
  primary: "var(--primary)"
  primary-foreground: "var(--primary-foreground)"
  secondary: "var(--secondary)"
  secondary-foreground: "var(--secondary-foreground)"
  muted: "var(--muted)"
  muted-foreground: "var(--muted-foreground)"
  accent: "var(--accent)"
  accent-foreground: "var(--accent-foreground)"
  destructive: "var(--destructive)"
  destructive-foreground: "var(--destructive-foreground)"
  destructive-on-fill: "var(--destructive-on-fill)" # AA on red-500 fills
  info: "var(--info)"
  info-foreground: "var(--info-foreground)"
  success: "var(--success)"
  success-foreground: "var(--success-foreground)"
  warning: "var(--warning)"
  warning-foreground: "var(--warning-foreground)"
  background: "var(--background)"
  foreground: "var(--foreground)"
  card: "var(--card)"
  card-foreground: "var(--card-foreground)"
  popover: "var(--popover)"
  popover-foreground: "var(--popover-foreground)"
  border: "var(--border)"
  input: "var(--input)"
  ring: "var(--ring)"
  placeholder: "var(--color-placeholder)"
  field-track: "var(--color-field-track)"           # slider / gauge inactive
  field-range: "var(--color-field-range)"           # slider / gauge active
  sidebar: "var(--sidebar)"
  sidebar-foreground: "var(--sidebar-foreground)"
  sidebar-primary: "var(--sidebar-primary)"
  sidebar-accent: "var(--sidebar-accent)"
  sidebar-border: "var(--sidebar-border)"
  sidebar-ring: "var(--sidebar-ring)"
  chart: ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]
  overlay: "var(--overlay)"
  surface-tint: "var(--surface-tint)"
  surface-tint-strong: "var(--surface-tint-strong)"

typography:
  # Inter (next/font/google) sets --font-sans on <html>, so the `font-sans`
  # utility resolves to Inter project-wide. --font-heading / --font-mono are
  # unbound and fall through to ui-sans-serif / ui-monospace (system).
  # Lora sets --font-serif (font-serif). Geist Sans stays in styles/fonts.ts
  # as the local-font wiring reference only — not bound to any token.
  display-var: "var(--font-heading)"      # Tailwind: font-heading (system fallback)
  body-var: "var(--font-sans)"            # Tailwind: font-sans — Inter
  mono-var: "var(--font-mono)"            # Tailwind: font-mono (system monospace)
  serif: "var(--font-serif)"              # Lora — bound, reserved for editorial accents
  geist-sans: "var(--font-geist-sans)"    # local font reference only, unbound
  scale: "Tailwind v4 default + custom text-2xs (10px), text-3xs (8px)"

rounded:
  base: "var(--radius)"            # 10px
  scale: "rounded-{xxs,xs,sm,md,lg,xl,2xl,3xl,4xl} — multipliers of --radius"
  inset: "var(--radius-inset-*)"   # parent radius minus 1px (for ::before highlights)

spacing:
  scale: "Tailwind v4 default (--spacing = 0.25rem). Prefer scale utilities over arbitrary brackets."
  field: "var(--spacing-field-{xs,sm,md,lg})"  # 26 / 30 / 34 / 38 — form-control heights
  field-leading: "var(--leading-field-*)"      # aliased so input line-height matches height
  inset: "p-inset-* utilities — 1px-inset paddings for 1px-bordered shells"

breakpoints:
  xxs: "374.98px"
  xs: "479.98px"
  # sm / md / lg / xl / 2xl — Tailwind v4 defaults

shadows:
  glow: "var(--shadow-glow)"       # 0 1px black/5% — the only shadow primitive

motion:
  ease-soft: "var(--ease-soft)"    # cubic-bezier(0.32, 0.72, 0, 1)
  animations:
    - skeleton
    - caret-blink
    - spin-around
    - "marquee-{left,right,up,down}"

components:
  # Full inventory, import paths, conflict order, RHF wrapping rules
  # live in docs/ui/components.md. DO NOT duplicate here.
  primitives: "~/ui/*"                     # Base UI + shadcn Base Nova + diceui + coss.ui
  rhf-fields: "~/components/fields/*"      # Always wrap, never bare primitive
  cn: "~/lib/cn"                           # twMerge(clsx(...))
  logger: "~/utils/logger"                 # not console.log
  try-catch: "~/utils/try-catch"           # not raw try/catch
  errors: "~/utils/errors"                 # getErrorMessage
---

## Overview

This is a Next.js 16 starter template, not a brand. The visual system is intentionally neutral — a sober, developer-first monochrome substrate on OKLCH-derived zinc surfaces, paired with the Base UI primitive library and a Tailwind v4 semantic-token model. Every role (primary, destructive, sidebar, chart) is one CSS variable; every component is a thin shell over Base UI; every text size sits on the Tailwind v4 scale plus a two-step sub-xs extension for micro-text.

The template is the substrate. Brands are added by editing **`styles/globals.css`** (`:root` for light, `.dark` for dark mode) — every component re-themes automatically because they bind to semantic tokens, not raw colors. Component wiring (import paths, RHF wrappers, conflict order between Base UI / shadcn / diceui / coss / custom ports) is the domain of **`docs/ui/components.md`** — design-agents and coding-agents share the same components, but ask different questions about them.

## 1 · Visual Theme & Atmosphere

Mood: neutral, sober, technical. The base aesthetic is a near-white canvas (`--background`) with near-black ink (`--foreground`), inverted in dark mode. Color is reserved for semantic signal — destructive, info, success, warning — and for charts and the optional sidebar accent. There is no brand color shipped with the template; the template intentionally has no opinion about hue so consumers can drop one in.

Geometry is rounded. The radius scale is anchored at 10px (`--radius`) and multiplies/divides for nine steps (xxs through 4xl). Cards, inputs, dialogs, popovers all sit on the same scale; there is no zero-radius brutalism in this template.

Density is medium. Forms use a four-step `--spacing-field-*` height ladder (26 / 30 / 34 / 38px) so input height and selection rectangle line up to the pixel. Layouts breathe with Tailwind's default spacing scale; arbitrary-bracket spacing (`p-[17px]`) is discouraged in favor of scale units.

To rebrand for a project: change `--primary`, `--accent`, optional `--sidebar-*` in `styles/globals.css`. Don't touch this file unless the role semantics themselves change.

## 2 · Color Palette & Roles

Pure semantic-token model. Every visual role is a CSS variable resolved per-mode:

- `:root` block (light) — `styles/globals.css` lines 9–109
- `.dark` block — lines 111–208
- `@theme inline` block (Tailwind v4 registration) — lines 210–436

Roles ship as foreground/background pairs that swap together (`--primary` / `--primary-foreground`, `--card` / `--card-foreground`, etc.). Two notes worth knowing:

- **`--destructive-on-fill`** is a separate token from `--destructive-foreground` because `--destructive-foreground` (red-700) fails AA when used as text on `--destructive` fill (red-500). Use `-on-fill` for filled destructive buttons / badges; use `-foreground` for outlined / soft variants.
- **`--color-placeholder`** is `alpha(--muted-foreground / 70%)`. Single source of truth for every input, select, combobox, picker trigger, editable preview empty state.

Dark mode is opt-in via the `.dark` class on a parent — declared as `@custom-variant dark (&:is(.dark *))` so utilities like `dark:bg-card` work as expected. Foreground/background pairs flip but their semantic meaning does not.

Charts ship five colors (`--chart-1` through `--chart-5`) tuned to read in both modes. Sidebar has its own seven-token sub-palette so it can run a different chrome than the main canvas without polluting global roles.

## 3 · Typography Rules

Fonts are loaded in `styles/fonts.ts` and applied to `<html>` via the `FONT_FAMILY` className in `app/layout.tsx`. next/font exposes them as CSS vars:

| CSS var | Family | Bound by Tailwind utility? |
|---|---|---|
| `--font-sans` | **Inter** (Google) | Yes — `font-sans` |
| `--font-serif` | **Lora** (Google) | Yes — `font-serif` |
| `--font-heading` / `--font-mono` | — | No — system fallback (`ui-sans-serif` / `ui-monospace`) |
| `--font-geist-sans` | **Geist Sans** (local, 100–900) | No — reference only (see note) |

> **Note.** Inter is bound to `--font-sans`, so `font-sans` (the default body/UI face) is Inter project-wide. `--font-heading` and `--font-mono` are unbound and fall through to system fonts. **Geist Sans** stays wired in `styles/fonts.ts` purely as the canonical example of `next/font/local` usage — it is not applied anywhere; reference it directly via `font-[var(--font-geist-sans)]` if needed. Geist Mono was removed.

Tailwind v4 default size scale (`text-xs` through `text-9xl`) is in effect, plus two sub-xs steps registered in `@theme inline`:

- `text-2xs` — 10px / 16px line-height — badges, dense table cells, status indicators
- `text-3xs` — 8px / 14px line-height — micro labels

Headings are sentence-case by default. No uppercase-as-default — when uppercase is needed, scope it to mono labels with `font-mono uppercase tracking-wide`.

## 4 · Component Stylings

**See `docs/ui/components.md` for the full component inventory, import paths, alias table, conflict order, and RHF wrapping rules.** It is the canonical reference; this section documents *aesthetic patterns* the components share.

Key patterns:

- **Variant composition** — every component uses `cva()` from `class-variance-authority` and `cn()` from `~/lib/cn`. Variants follow the shadcn vocabulary (`variant`, `size`, plus component-specific axes). See any file under `components/ui/**` for the canonical shape.
- **Render prop, not asChild** — this is Base UI, not Radix. Use `render={<Slot />}` to project a component into another element. `asChild` is a Radix idiom and does not exist here.
- **Refs as props** — React 19. Pass `ref` directly; do not wrap in `forwardRef`.
- **RHF wiring** — never bind RHF to a bare primitive. Use `~/components/fields/<x>-field` (FieldRoot, TextField, SelectField, etc. — built on Base UI Field).
- **Conflict order** when a component name exists in multiple libraries: **custom > coss > shadcn > diceui > Base UI**. Documented in `components.md` § Rules.
- **Imports** — direct only (`~/ui/<file>`, no `.tsx`). No barrel re-exports except six intentional compound families (color-picker, mention, stepper, time-picker, tour, media-player) which each carry an `index.ts` with a justifying comment.

## 5 · Layout Principles

- **Spacing** — Tailwind v4 default `--spacing` (0.25rem unit). `px ÷ 4 = scale unit` → `max-h-65` not `max-h-[260px]`. Arbitrary brackets are for off-scale or non-spacing values (specific hex, `calc()`, gradients).
- **Form controls** — `--spacing-field-*` (4-step scale) controls height; `--leading-field-*` aliases the same values to line-height so the selection rectangle equals the input height. Size variants drop one tier at `sm:` (mobile inputs are one step larger for touch).
- **1px-bordered shells** — when a card or button has a 1px border, use the `p-inset-*` utilities + `rounded-inset-*` on `::before` highlight pseudos. This keeps the inner glow flush with the parent corner minus the border.
- **Breakpoints** — Tailwind defaults plus two custom below `sm:`:
  - `xxs:` 374.98px (very small phones)
  - `xs:` 479.98px (standard phones)
- **Mobile-first** — write base styles for the smallest viewport, layer up with `xs:` / `sm:` / `md:`.

## 6 · Depth & Elevation

Minimal. The only shadow primitive is `--shadow-glow` (`0 1px alpha(black / 5%)`). Elevation is communicated through:

1. **Hairline borders** in `--border` color.
2. **Inset `::before` highlights** using `--radius-inset-*` so the highlight follows the parent corner minus the 1px border.
3. **Surface tints** — `--surface-tint`, `--surface-tint-strong`, `--overlay` — registered as `bg-*` utilities.

There is no drop-shadow culture in this template. Modals and popovers rely on overlay + border, not floating shadows.

## 7 · Do's and Don'ts

**DO**
- Import Base UI from `@base-ui/react`.
- Use `render={<Component />}` to project elements.
- Pass `ref` as a prop (React 19).
- Compose classes with `cn()` from `~/lib/cn`.
- Log via `~/utils/logger`. Wrap risky calls with `~/utils/try-catch`. Surface error messages with `~/utils/errors`.
- Bind RHF through `~/components/fields/*` wrappers, never bare primitives.
- Wrap client components using uncached data (`useSearchParams`, auth state, viewport hooks) in `<Suspense>` so PPR works.
- Use `useEffectEvent` for stable effect handlers (replaces the `useCallback` pattern under React Compiler).
- Use `as const` instead of TypeScript `enum`.
- Derive types via `Pick` / `Omit` / `Awaited` — never recreate.

**DON'T**
- Don't import from Radix. Don't use `asChild`. Don't use `forwardRef`.
- Don't write `useMemo` / `useCallback` / `React.memo`. React Compiler handles memoization. The only carve-out is interior-mutability libraries (TanStack Table/Virtual, react-hook-form, MobX, zustand, @tanstack/react-query) — scope the opt-out with `"use no memo"` inside the component body (not at file top).
- Don't `console.log`. Don't `try/catch` directly.
- Don't add barrel `index.ts` re-exports (except the six documented compound families).
- Don't inline hex colors. Reach for the semantic token (`bg-card`, `text-muted-foreground`, `border-destructive`).
- Don't run `pnpm dev` / `pnpm start` from an agent — the user runs the dev server separately.

## 8 · Responsive Behavior

- **Custom breakpoints** below `sm:` — use `xxs:` (374.98px) and `xs:` (479.98px) when behavior needs to differ between small phones.
- **Form-control sizing** — variants drop one tier at `sm:` so mobile gets larger touch targets without explicit overrides at each call-site.
- **PPR / Suspense** — Next.js 16 ships Partial Prerendering. Client components that read uncached data (auth, search params, viewport) must be wrapped in `<Suspense>` so the prerender can complete.
- **Sidebar** — `~/ui/sidebar` ships with collapse / mobile-sheet behavior and its own token scope (`--sidebar-*`). Use it rather than rolling navigation chrome by hand.

## 9 · Agent Prompt Guide

Quick token cheatsheet:

| Need | Reach for |
|---|---|
| Page surface | `bg-background text-foreground` |
| Card / panel | `~/ui/card` → `bg-card text-card-foreground border` |
| Popover / dialog surface | `bg-popover text-popover-foreground` |
| Muted text | `text-muted-foreground` |
| Primary CTA | `~/ui/button` (default variant) |
| Destructive CTA | `~/ui/button variant="destructive"` (uses `--destructive-on-fill`) |
| Sidebar | `~/ui/sidebar` (already token-scoped) |
| Form fields | `~/components/fields/<x>-field` (never bare primitive) |
| Code block | `font-mono` + `bg-code text-code-foreground` |
| Micro label | `text-2xs font-mono uppercase tracking-wide` |

Example prompts that work well against this template:

- *"Build me a settings page using this template."* → Agent should pull `~/ui/card`, `~/components/fields/*`, semantic tokens (`bg-card`, `text-muted-foreground`), `~/ui/button`. No hex.
- *"Add a destructive confirm dialog."* → `~/ui/alert-dialog` + `Button variant="destructive"`. Agent should NOT invent red — the variant binds to `--destructive` + `--destructive-on-fill`.
- *"Make a dashboard sidebar."* → `~/ui/sidebar` (already token-scoped via `--sidebar-*`). Do not handcraft a `<nav>` shell.
- *"Rebrand to a teal accent."* → Edit `--primary` (and optionally `--accent`, `--sidebar-primary`, `--ring`) in `styles/globals.css` `:root` + `.dark`. Every component re-themes automatically. Do not edit individual component files.

When in doubt, the rule is: **semantic token over raw value, wrapper over primitive, scale unit over arbitrary bracket.**
