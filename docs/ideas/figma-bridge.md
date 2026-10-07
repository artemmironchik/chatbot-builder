# Idea: Showcase → Figma bridge for designers

Status: **superseded** — the "no MCP, no plugins" constraint below is obsolete. The official Figma MCP is now available, so instead of browser copy-paste we build a real themed Figma library (variables + components) from the running showcase. See **`docs/plans/we-need-some-sort-bubbly-catmull.md`** (full plan). This file is kept for the original context/analysis.
Owner: TBD
Last updated: 2026-05-02

---

## Why

Our showcase page now serves three audiences (dev, LLM, designer). Designers at the agency are increasingly being asked to lay out simple work using *our* unified UI kit instead of raw shadcn / coss UI / Base UI. Today the loop is:

1. Designer opens `/showcase`, sees a component.
2. Designer eyeballs it, recreates it manually in Figma (often inconsistently with the live theme).
3. Result drifts from the actually-shipped design tokens.

A "copy → paste into Figma" affordance would let designers grab a component (or its tokens) directly from the running showcase and drop it into a Figma file with theme parity.

---

## Constraints (locked)

- **No MCP, no plugins we author.** Plain in-browser copy-paste. The user clicks a button in our UI → presses Cmd+V in Figma → something useful appears.
- **No build-time export.** Source of truth is the live, themed showcase render — so dark mode / token changes are reflected automatically.
- **Out of scope:** any reverse direction (Figma → code), and any "live sync" link.

---

## What Figma actually accepts on paste

Worth grounding the idea in Figma's clipboard reality before designing UX:

| Clipboard payload | Figma behavior | Editability |
|---|---|---|
| SVG (`image/svg+xml` or text) | Becomes vector frame, layers preserved, fills/strokes editable | ✅ High |
| PNG / image | Rasterized image layer | ❌ None |
| HTML (`text/html`) | **Ignored natively.** Picked up by 3rd-party plugins (`html.to.design`, Builder.io, Anima) when their plugin is open | ⚠️ Plugin-dependent |
| Plain text | Text layer | ✅ Text only |
| Figma's own internal format | Full fidelity (auto-layout, components, variables) | ✅✅ Highest — but requires producing their proprietary clipboard format, which is undocumented and changes |

**Conclusion:** without a plugin, the realistic ceiling is **SVG + image + text**. With `html.to.design` (popular, free tier) the ceiling jumps to *real layered Figma frames with auto-layout*.

---

## Three plausible product shapes

### Option A — Inspector overlay (lightweight)
Hover any showcase card → small floating panel shows the resolved tokens (colors, font, spacing, border radius). Each token has a one-click copy button. Designers manually rebuild in Figma but with exact values.

- Effort: **low** (DOM inspection + `getComputedStyle`).
- Win: solves the "drifting from real tokens" pain immediately.
- Loss: still manual rebuild.

### Option B — Copy as SVG snapshot
Hover → "Copy as SVG" button. We rasterize the component DOM to SVG (using `html-to-image` / `dom-to-svg` / similar). Paste into Figma → layered vector.

- Effort: **medium**. Library exists; quality varies for complex components (gradients, filters, transforms).
- Win: works without any Figma plugin. One-click.
- Loss: no auto-layout, text becomes paths or basic text, interactivity discarded. Components with portals (dropdowns, dialogs in open state) need special-case capture.

### Option C — Copy as `html.to.design`-compatible HTML
Hover → "Copy for Figma" button. We serialize the component's HTML + computed inline styles → put in clipboard as `text/html`. Designer opens `html.to.design` plugin in Figma → paste → real Figma frame with auto-layout.

- Effort: **medium-low** (mostly serialization).
- Win: highest fidelity short of writing a plugin. Real Figma layers, editable.
- Loss: requires designers to install one third-party plugin (free tier exists). Bound to that plugin's quirks.

### A + B + C combo (single dropdown)
Same UI affordance, designer picks the mode that fits the task. Inspector for quick token grab, SVG for icons/static, HTML for full layouts. Discoverability + flexibility, only marginal extra effort over building any one path.

---

## Recommendation (if/when we pursue this)

1. **Start with Option A.** Cheapest, immediately useful, no library risk. Validates the workflow with real designers before investing.
2. **Add B as second step** for icons, badges, charts — components where vector copy is high-fidelity.
3. **Layer C on top** only after at least one designer asks for it. Don't build the plugin-dependent path on speculation.

Build order also lets us shed C entirely if A+B is "good enough."

---

## Where this lives in the showcase code

When/if built:

- Hover affordance: per-section card in `app/showcase/_components/showcase-content.tsx` (`<section>` wrapping each `<Component />`). Add a corner-anchored toolbar that appears on hover.
- Token resolution: read from the rendered DOM with `getComputedStyle`, map back to Tailwind v4 design tokens via the project's CSS variable names.
- SVG/HTML serialization: an isolated helper in `lib/figma-bridge/` (doesn't exist yet). Keep it lazy-loaded so it doesn't bloat the main showcase bundle.
- Doesn't touch `structure.tsx` — purely additive.

---

## Risks & unknowns

- **Token mapping accuracy.** `getComputedStyle` returns resolved px / hex, not the token name. Need a reverse-lookup table from CSS variable values → Tailwind/coss token names. Doable but tedious to maintain.
- **Portals & overlays.** Components like Dialog, Popover, Tooltip render outside their card. The "copy" button needs an explicit "open + capture" mode, or we exclude these from the feature.
- **Animation / transient states.** Capturing hover/focus/active variants requires forcing the state on the live DOM before snapshotting.
- **Cross-browser clipboard.** Multi-format clipboard payloads need `navigator.clipboard.write([new ClipboardItem(...)])` — not all browsers handle multiple MIME types in one item; may need fallback.

---

## Verdict

Worth doing **eventually** — the "designers drift from real tokens" problem is real and recurring. But not now: the showcase regrouping just landed, and we should let the new structure settle (and let the future "copy to Figma" feature ride on top of it without contortion). Park this; revisit when a designer actually hits the wall.

---

## Open questions

1. Do we have a designer who'd pilot this if we shipped Option A in a week? (If not → defer indefinitely.)
2. Are we willing to mandate `html.to.design` plugin install for the agency, or must this work plugin-free?
3. Should the inspector also surface the *coss component name + import path* so designers/PMs can reference components in tickets ("use Card with Stack inside") — this is a separate small feature that could ship independently.
