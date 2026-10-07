# Figma design-system migration progress

Live tracker of what's mirrored into the **UX-MIND Design System** Figma file ([`ydvkTw4VaosRhLPhGef7wZ`](https://www.figma.com/design/ydvkTw4VaosRhLPhGef7wZ)). Update this as components land. Companion to `docs/plans/we-need-some-sort-bubbly-catmull.md` (full plan).

**Run id:** `uxmind-ds-2026-07` · **Source of truth:** running app + `docs/design-tokens.json` (Figma is a mirror; on drift re-export + re-run, never hand-edit).

## Legend
✅ done (both themes, full chrome, verified vs live) · 🟡 partial · ⬜ not started

## Foundations
| Item | Status | Notes |
|---|---|---|
| Color variables (Light/Dark, 48) | ✅ | scopes + `var(--)` code syntax |
| Radius / Field / Text collections | ✅ | single-mode |
| Text styles (typography tokens) | ✅ | **15 styles** incl. Display/H1, Body/XL, Body/Large-Emphasis, Code/Inline (JetBrains Mono). Applied as tokens across built components. |
| Colors foundations page (2 bands) | ✅ | |
| Typography foundations specimen | ✅ | all 15 styles documented |
| Icons — **Lucide** | 🟡 | **7** built from `lucide-react` source via `createNodeFromSvg`: Mail, Search, Plus, ArrowRight, Spinner, Check `110:4`, Trash `110:11`. ~58 more showcase icons pending (repeatable pipeline ready). |

## v1 Components (atoms → molecules, per plan)
| # | Component | Status | Node / notes |
|---|---|---|---|
| 1 | **Separator** | ✅ | page `90:2`, set `90:5` (Orientation: Horizontal `90:3` / Vertical `90:4`), Light `91:19` + Dark `92:2`. Fill bound to `border` token; auto-themes. 3 axes mirrored (Horizontal / Vertical A\|B\|C / In Context card). |
| 2 | **Label** | ✅ | page `95:2`, set `95:7` (Variant: Default `95:3` / Sublabel `95:5`), Light `95:24` + Dark `96:9`. Text-style + color tokens; gap-2 icon slot. Pairing bands use Label+Input/Textarea instances. |
| 3 | **Kbd** | ✅ | page `99:2`, component `99:3` (`Key` TEXT prop). Light `100:55` + Dark `101:18`. bg-muted, radius-sm, Label/Small + muted-fg tokens. KbdGroup = gap-1 instance rows. |
| 4 | **Badge** | ✅ | page `106:2`, set `108:359` (**Variant×State = 12×5 = 60**). Light `116:342` + Dark `118:28`. All 8 display + 4 count variants; interactive states (Default/Hover/Active/Focus/Disabled) derived from tokens; icon variant (Check/Mail/Trash). Bands mirror all 6 showcase sections. |
| 5 | **Skeleton** | ✅ | page `124:2`, set `124:5` (Animation: Shimmer `124:4` / Pulse `124:3`). Light `125:2` + Dark `126:4`. rounded-sm, bg-muted; shimmer = frozen gradient sweep. |
| 6 | **Button** | ✅ | set `17:145`, Light `17:146` + Dark `22:30`. 42 variants. Quality bar. |
| 7 | Toggle & Toggle Group | ⬜ | |
| 8 | Switch | ⬜ | |
| 9 | Checkbox | ⬜ | |
| 10 | Radio Group | ⬜ | |
| 11 | **Input** | ✅ | page `58:2`, set `60:26` (18 variants: Size×State incl. Error Focused), File group, Light `60:33` + Dark `60:232`. |
| 12 | **Textarea** | ✅ | set `73:110`, Light `74:226` + Dark `74:316`. Shares Input chrome + resize grip. |
| 12b | **Input Group** | ✅ | 6 addon patterns, Light `74:205` + Dark `79:140`. Real Lucide Mail/Search. |
| 13 | Select | ⬜ | |
| 14 | Field | ⬜ | |
| 15 | Avatar | ⬜ | |
| 16 | Progress | ⬜ | |
| 17 | Card | ⬜ | |
| 18 | Alert | ⬜ | |
| 19 | Banner | ⬜ | |
| 20 | Tabs | ⬜ | |

**Deferred to v2:** Portals — Dialog, Popover, Tooltip, Drawer, Sheet, Dropdown/Context menu (render outside card, need open-state capture).

## Page layout convention
On the shared **Input** page (Text Input family) components sit in **horizontal columns**, each with Light band on top + Dark band below: `Input | Input Group | Textarea`. Raw variant sets + icon sources tucked in a top strip on a neutral canvas.

## Verified facts + gotchas (measured from live app, not assumed)
- **Focus ring** = `focus-ring` util = `ring-2 ring-ring`. `--color-ring` = `color-mix(in oklab, --ring 20%, transparent)` → computed `oklab(.269/0.2) 0 0 0 2px` = **20% translucent, NOT solid**. Figma: bind `ring` var `2:31` (token itself carries alpha 0.20) at paint **opacity 1.0** — never layer extra paint opacity (double-alpha). Geometry = full-size child RECTANGLE at 0,0, `strokeAlign=OUTSIDE`, 2px, radius matched, `constraints=STRETCH`. Ring is **neutral/universal** (not per-variant tinted). Canonical ref: Input focus variant `60:6`.
- **Badge icons** (measured via playwright computed styles): size **12×12** (not 14), `opacity 0.8`, `stroke = badge text color via currentColor` (Outline→foreground, Success→success-foreground, Info→info-foreground, Destructive→white destructive-on-fill). `gap-1` = 4px. Bind icon vector strokes to each badge's fg var, **not** always `foreground`.
- **Lucide icon components** (via `createNodeFromSvg`): inner SVG frame must have `constraints=SCALE` + `clipsContent=false`, else instances resized below 24px render the vector at full 24px and overflow into neighboring text.
- **Wrapped auto-layout rows** (`layoutWrap=WRAP`): set BOTH `itemSpacing` (main axis) AND `counterAxisSpacing` (cross axis = vertical gap between wrapped lines).
- **Status badges** (`bg-{color}/10`): `setBoundVariableForPaint` resets paint opacity to 1, and instances snapshot opacity=1 — apply the `/10` (or hover `/15`, active `/20`) opacity in a **second pass** after binding, on set children AND instances.
- **Kbd/min-width atoms**: base needs `primaryAxisSizingMode=AUTO` + `minWidth` (never `resize()` both axes), else wide content stays at min-width and overflows.
- **State ledger** (`dsb-state-{RUN_ID}.json`) lived in ephemeral temp and got cleaned mid-session — **temp is NOT durable**. This doc + the tagged Figma nodes (`setSharedPluginData('dsb',…)`) are the real record. Rehydrate by scanning the Figma file by name/tag.

## Refresh
Tokens/components changed → `pnpm tokens:export` (dev server up) → re-run Figma build with run id `uxmind-ds-2026-07` (idempotent).
