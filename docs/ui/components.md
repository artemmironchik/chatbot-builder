# UI Components — LLM reference

Claude Code only. Human version: `components.md`. Source of truth for filenames, imports, conflicts.

## Rules

1. Paths: `components/ui/*` (primitives), `components/fields/*` (RHF), `components/providers/*`.
2. Imports: `~/ui/<file>` (no `.tsx`). Fields: `~/components/fields/<file>`. NEVER `@base-ui-components/react/*` in feature code — use wrapper.
3. No barrel / index re-exports — **except** intentional folder-barrels for compound component families (color-picker, mention, stepper, time-picker, tour, media-player). Each `index.ts` carries a comment justifying the carve-out. Import via `~/ui/<folder>` (resolves to `index.ts`).
4. Filename = kebab of component name. Exceptions in §Filename exceptions.
5. Conflict order when name exists in multiple: **custom > coss > shadcn > diceui > Base UI**. Reason: customs intentional; coss matches Base Nova; shadcn wraps third-party; diceui Radix-only.
6. RHF wiring → `~/components/fields/<x>-field`, NOT bare primitive.
7. Before `pnpm shadcn add`: check tables. Many names already in repo as ports.

## Aliases (user says → import)

| Said                         | Import                                | Primitive                     |
| ---------------------------- | ------------------------------------- | ----------------------------- |
| Hover/Preview Card           | `~/ui/hover-card`                     | Base UI preview-card          |
| Dropdown / Menu              | `~/ui/dropdown-menu`                  | Base UI menu                  |
| Menubar                      | `~/ui/menubar`                        | Base UI menu (shared)         |
| Context Menu                 | `~/ui/context-menu`                   | Base UI context-menu          |
| Sheet                        | `~/ui/sheet`                          | Base UI dialog (anchored)     |
| Drawer                       | `~/ui/drawer`                         | Base UI drawer (vaul)         |
| Dialog                       | `~/ui/dialog`                         | Base UI dialog                |
| Alert Dialog                 | `~/ui/alert-dialog`                   | Base UI alert-dialog          |
| Responsive Dialog            | `~/ui/responsive-dialog`              | Dialog ≥md / Drawer <md       |
| Toast/Tooltip/Popover        | `~/ui/{toast,tooltip,popover}`        | Base UI same                  |
| Input OTP                    | `~/ui/input-otp`                      | Base UI otp-field             |
| Avatar / Avatar Group        | `~/ui/avatars`                        | Base UI avatar (single+group) |
| Tags Input                   | `~/ui/tags-input`                     | custom port                   |
| Combobox/Autocomplete/Select | `~/ui/{combobox,autocomplete,select}` | Base UI same                  |
| Faceted                      | `~/ui/faceted`                        | Popover + Command (custom)    |

## Task → component

- Form input + RHF → `~/components/fields/<x>-field`
- Modal → `~/ui/dialog`. Mobile-aware → `~/ui/responsive-dialog`
- Side panel → `~/ui/sheet` (anchored) or `~/ui/drawer` (swipe)
- Confirm prompt → `~/ui/alert-dialog`
- Right-click menu → `~/ui/context-menu`
- Search-select single → `~/ui/combobox` or `~/ui/autocomplete`
- Multi-select → `~/ui/combobox` (multiple) or `fields/multi-combobox-field`
- Faceted filter → `~/ui/faceted`
- Tag input → `~/ui/tags-input`. Mention picker → `~/ui/mention`
- OTP/Password/Phone/Mask → `~/ui/{input-otp,input-password,phone-input,mask-input}`
- Editable spreadsheet → `components/data/grid/*`
- Sortable/filter table → `components/data/table/*`
- DnD list → `~/ui/sortable`. DnD board → `~/ui/kanban`
- Chart → `~/ui/chart` (recharts)
- Date → `fields/date-field` or `~/ui/calendar`
- Auto-truncating text → `~/ui/text-with-tooltip`
- Stacked avatars → `~/ui/avatars` (`AvatarGroup`)
- TOC / scroll-spy → `~/ui/toc`
- Async server data in Suspense → `~/ui/await`
- SR-only → `~/ui/visually-hidden`. Hide pre-hydration → `~/ui/client-only`
- Tap target expand → `~/ui/hitbox`. aria-busy wrapper → `~/ui/pending`
- Chat transcript → `~/ui/message` (row/avatar/header/footer) + `~/ui/bubble` (the tinted surface). Auto-scrolling viewport → `~/ui/message-scroller`
- Inline timeline divider ("Today", "Model switched") → `~/ui/marker`
- File chip / upload tile → `~/ui/attachment`. Multi-file strip → `AttachmentGroup`
- Stepped question flow → `~/ui/questionnaire`

## Filename exceptions (NOT kebab of name)

- Avatar → `avatars.tsx` (coss; exports `Avatar` + `Avatars`)
- Table of Contents → `toc.tsx`
- Media Player → `components/media-player/media-player.tsx` (multi-file)
- Data Table → `components/data/table/*`
- Data Grid → `components/data/grid/*`

## Duplicates / blocks

- diceui `Checkbox Group` / `Combobox` / `Kbd` / `Scroller` — Radix-only, blocked. Use coss `checkbox-group`/`combobox`/`scroll-area` or shadcn `kbd`.

## Inventory

### shadcn — `~/ui/<file>`
alert, **attachment**, **bubble**, calendar (react-day-picker), carousel (embla), chart (recharts: ChartContainer/Tooltip/Legend, CSS vars), dropdown-menu, empty, hover-card, input-otp, item, kbd, **marker**, **message**, **message-scroller**, **questionnaire**, resizable (react-resizable-panels), skeleton, spinner, table.

**AI-chat set** (bubble, message, marker, attachment, message-scroller, questionnaire) — ported from the shadcn `base-nova` registry. `message-scroller` + `questionnaire` are the only components backed by the `@shadcn/react` npm package (headless, parallel to Base UI, not built on it); the other four are Base UI or plain markup.

### coss — `~/ui/<file>`
accordion, alert-dialog, autocomplete, **avatars** (Avatar+AvatarGroup), badge, breadcrumb, button, card, checkbox, checkbox-group, collapsible, combobox, command, dialog, drawer (vaul swipe), field, fieldset, form, frame, group, input, input-group (input + addons), label, menubar (shares menu w/ dropdown), meter, navigation-menu, number-field, pagination, popover, progress, radio-group, scroll-area, select, separator, sheet (anchored Dialog), sidebar, slider, switch, tabs, textarea, toast, toggle, toggle-group, toolbar, tooltip.

### diceui — `~/ui/<file>`
action-bar, angle-slider, badge-overflow, banner, circular-progress, **color-picker**📁, color-swatch, compare-slider, cropper, editable, file-upload, fps, gauge, key-value, marquee, mask-input, masonry, phone-input, qr-code, rating, relative-time-card, responsive-dialog, scroll-spy, segmented-input, selection-toolbar, speed-dial, stack, stat, status, **stepper**📁, swap, **time-picker**📁, timeline, **tour**📁.

📁 = folder w/ intentional barrel `index.ts`. Import via `~/ui/<folder>`.

### Custom single-file — `~/ui/<file>`
context-menu, faceted, input-password, kanban, listbox, sortable, tags-input, text-with-tooltip, theme-toggle, visually-hidden-input, **toc** (filename diverges).

### Custom folder (intentional barrel) — `~/ui/<folder>`
- **mention/** — contenteditable mention picker. Files: mention.tsx, hooks.ts, store.ts, tag-variants.ts, types.ts, utils.ts.

### Shared UI lib — `~/ui/lib/<file>` (no barrel)
- **compose-refs** — `composeRefs` / `useComposedRefs` for merging multiple refs onto a Base UI primitive.
- **ui-types** — shared type aliases: `FieldSize` (`sm`/`default`/`lg`), `FieldSizeWithNumber`, `Orientation`, `Side`, `Align`.
- **progress-validation** — `DEFAULT_PROGRESS_MAX`, `isValidNumber/MaxNumber/ValueNumber`, `getDefaultValueText`, `getInvalid{Value,Max}Error`. Used by `gauge`, `circular-progress`.
- **geometry-utils** — `getNormalizedAngle`, `polarToCartesian`, `describeArc` (SVG arc helper). Used by `gauge`.

Color-picker keeps its conversion helpers locally at `~/ui/color-picker/utils` (`hexToRgb`, `rgbToHsv`, `colorToString`, `parseColorString`, `getHasAlpha`, etc.).

### Custom multi-file (no barrel — direct file imports)
- `components/media-player/*` — vidstack-style. Root `media-player.tsx`. Subs: audio, captions, controls, controls-overlay, download, error, fullscreen, loading, loop, pip, play, playback-speed, portal, seek{,-backward,-forward}, settings, time, tooltip, video, volume, volume-indicator. (`index.ts` exists.)
- `components/data/table/*` — diceui DataTable port + tablecn extensions (filter builder, command-palette filter, multi-col draggable sort, floating action bar, row-action dropdown). URL-state↔query via in-memory + Prisma adapters.
- `components/data/grid/*` — editable spreadsheet. Cells: text/number/date/select/multi-select/file/url/checkbox. Kbd nav, clipboard, undo/redo, paste dialog, ctx menu, col header, search, row-height. Shares `components/data/shared/` w/ table.

### Fallbacks — `components/fallbacks/<file>`
empty.tsx, error.tsx, error-config.ts, not-found.tsx, query-error-boundary.tsx, status.tsx, unauthenticated.tsx, unauthorized.tsx, under-dev.tsx. Use these for error/empty/auth-fail UIs instead of building inline.

### Layout — `components/layout/<file>`
header.tsx, footer.tsx. App-level chrome.

### Utility headless — `~/ui/<file>`
- await — async server component; awaits promise → `children` render prop. Use in `<Suspense>`.
- client-only — `useSyncExternalStore` (`getServerSnapshot→false`); optional `fallback`.
- hitbox — `::after` overlay; size/position/radius variants + `debug`; `useRender`.
- pending — `aria-busy` + event block. `usePending` hook → `pendingProps`. `Pending` component. Sets `data-pending`/`data-disabled`.
- portal — `react-dom` portal, SSR-safe; defaults `document.body`; `useRender`.
- presence — mount gate w/ `present`; function-as-children for exit anim.
- visually-hidden — SR-only span (clip-path inset); `useRender` + `mergeProps`.

### Fields — `~/components/fields/<file>`
Pattern: `<name>-field.tsx` wraps `~/ui/<x>`.

| field          | wraps `~/ui/<x>` |
| -------------- | ---------------- |
| field-root     | (shared root)    |
| autocomplete   | autocomplete     |
| checkbox       | checkbox         |
| checkbox-group | checkbox-group   |
| color          | color-picker     |
| combobox       | combobox         |
| date           | calendar         |
| date-range     | calendar         |
| editable       | editable         |
| file           | file-upload      |
| mask           | mask-input       |
| multi-combobox | combobox         |
| number         | number-field     |
| otp            | input-otp        |
| password       | input-password   |
| phone          | phone-input      |
| radio-group    | radio-group      |
| range-slider   | slider           |
| rating         | rating           |
| segmented      | segmented-input  |
| select         | select           |
| slider         | slider           |
| switch         | switch           |
| tags           | combobox         |
| text           | input            |
| textarea       | textarea         |
| time-picker    | time-picker      |
| toggle         | toggle           |
| toggle-group   | toggle-group     |

### Providers — `components/providers/<file>`
- `theme.tsx` — next-themes context only. UI lives in `~/ui/theme-toggle`.
- `hotkeys-provider.tsx` — @tanstack/react-hotkeys.

## Custom API notes (non-obvious only)

- **faceted** — `multiple` prop toggles single/multi. Exports `Faceted{,Trigger,BadgeList,Content,Input,List,Empty,Group,Item,Separator}`.
- **form** (`~/ui/form.tsx`) — RHF Controller layer. Exports `Form{,Field,Item,Label,Control,Description,Message}`. ARIA via `mergeProps`. RHF-bound field wrappers live in `components/fields/*` (built on `field-root.tsx`).
- **input-password** — `InputGroup` + Eye toggle. Props: `showToggle`, `defaultVisible`, `toggleAriaLabels`. Extends `InputProps` minus `type`.
- **kanban** — dnd-kit multi-col. Reorder via `KanbanColumnHandle`/`asHandle`. `KanbanOverlay` `{value,variant}`. SR `onDragMove`.
- **sortable** — dnd-kit. `useRender` replaces Radix `Slot`. vertical/horizontal/mixed (2D grid).
- **mention** — contenteditable `<div>` w/ inline mention spans (Discord/Slack/GitHub style, NOT atomic chips). `multiline` toggle.
- **listbox** — self-contained store, collection registry. Kbd nav vertical/horizontal/mixed. single + multi.
- **context-menu** — right-click / long-press. CVA `indicator`: start/end/start-box/none/switch. shadcn-compatible export names.
- **badge** (count variants) — `size="count"` + `variant="count-ghost|count-muted|count-outline|count-solid"`. Compact `h-4 min-w-4` font-mono tabular-nums span for numeric counts.
- **label** — CVA `variant`: `default` (normal label text) / `sublabel` (uppercase muted xs, for secondary labels/hints).
- **toggle** — icon-only auto-detected via `has-[>svg:only-child]` — no extra prop needed; padding/aspect adjust automatically.
- **text-with-tooltip** — `useRef` + `ResizeObserver` overflow detect; mounts Tooltip only when truncated. Props: `text`, `className`, `delayDuration`.
- **visually-hidden-input** — hidden `<input>` mirror sized via `ResizeObserver`. Dispatches native `input`/`click` for form-lib compat (checkbox/radio/switch + value). Used by sibling form primitives only.
- **tags-input** — Base UI port from scratch. See git `820f3ef`.
- **bubble** — CVA variants style the *child* `[data-slot=bubble-content]`, not the root. The root only owns alignment/width, so `BubbleReactions` and footers sit outside the tinted surface. `align="end"` also responds to a parent `Message`'s `data-align` via `group-data-[align=end]/message`. Two gotchas: (1) `BubbleReactions` is absolutely positioned and hangs 3/4 outside the bubble edge. `MessageContent` auto-reserves clearance for it (`:has([data-slot=bubble-reactions]):not(:last-child)`), so footers and following bubbles stay clear — but a Bubble placed outside a `MessageContent` must add its own bottom spacing. The pill itself is glass (`bg-card/90 backdrop-blur-sm` + hairline border + `shadow-sm`) rather than upstream's opaque `ring-3 ring-card`, which painted a hard halo that cut into the bubble and assumed a `--card` backdrop; the translucent version is backdrop-agnostic and needs no per-surface override; (2) the `tinted` variant derives its fill via `calc(c*0.4)` on the primary's chroma, so with this theme's near-achromatic primary it renders almost identically to `muted`/`secondary`. Upstream colour maths, kept as-is; pick `muted` if you want that tone deliberately.
- **message** — `MessageAvatar` is a bare slot `div`, deliberately NOT a wrapper around `~/ui/avatars`; the consumer puts an Avatar, icon, or initials inside. Don't "fix" it.
- **message-scroller** — wraps `@shadcn/react/message-scroller`. Re-exports `useMessageScroller`, `useMessageScrollerScrollable`, `useMessageScrollerVisibility` from the same module (documented carve-out from the no-reexport rule, same spirit as `AvatarPrimitive`). Must be wrapped in `MessageScrollerProvider`. Exit transition keeps a literal `cubic-bezier` — `ease-soft` decelerates and reads as hesitation on the way out.
- **attachment** — `state` prop (`idle`/`uploading`/`processing`/`error`/`done`) drives border, media tint and the `animate-skeleton` shimmer on the title. `AttachmentMedia` keeps hand-written icon sizing (not `triggerIcons`) because the glyph scales with both `size` and `orientation`.
- **questionnaire** — wraps `@shadcn/react/questionnaire`. `Root` takes `items` (each `{ name, choices }`); `Item` needs `name`; `Choice` needs `value`. `QuestionnaireInput` reuses `inputShellBase`/`inputShellState`/`inputShellHeight` + `inputInnerClass` so it matches every other form control.

## Global CSS (`styles/globals.css`)

Tailwind v4 (`@import "tailwindcss"`). Plugins: `tailwindcss-animate`, `@igorkowalczyk/is-browser`. Custom variants: `dark` (`&:is(.dark *)`), `skeleton-pulse` (`&:is([data-skeleton="pulse"] *)`).

### Semantic color tokens (use Tailwind class names)
`bg-background`/`text-foreground`, `primary`/`primary-foreground`, `secondary`/`secondary-foreground`, `muted`/`muted-foreground`, `accent`/`accent-foreground`, `destructive`/`destructive-foreground`/`destructive-on-fill` (text on a destructive fill), `info`/`info-foreground`, `success`/`success-foreground`, `warning`/`warning-foreground`, `card`/`card-foreground`, `popover`/`popover-foreground`, `code`/`code-foreground`/`code-highlight`, `border`, `input`, `ring`, `placeholder` (text-placeholder, muted-fg @ 70%), `chart-1..5`, `sidebar{,-foreground,-primary,-primary-foreground,-accent,-accent-foreground,-border,-ring}`, `field-track`, `field-range` (slider/gauge/timeline track + fill), `overlay`, `surface-tint` / `surface-tint-strong` (subtle/strong active surface fills, theme-aware).

All cross-theme alphas snap to the **/5 grid** (5/10/15/30/50/70%) — never invent off-grid values.

### Spacing / radius / typography scales
- Breakpoints: `xxs` 374.98px, `xs` 479.98px (plus default sm/md/lg/xl/2xl).
- Radius: `xxs`/`xs`/`sm`/`md`/`lg`/`xl`/`2xl`/`3xl`/`4xl`. Inset variants: `rounded-inset-{xxs,xs,sm,md,lg,xl,2xl}` (=parent − 1px) for `::before` highlights.
- Spacing-inset: `p-inset-{1,1.5,2,2.5,3,3.5,4}` and the per-axis variants `px-/py-/pt-/pr-/pb-/pl-/ps-/pe-inset-*` (= spacing − 1px) for content inside 1px-bordered shells.
- Form-control sizing: `h-field-{xs,sm,md,lg}` + `leading-field-{xs,sm,md,lg}` (26/30/34/38px). Backed by `--spacing-field-*` / `--leading-field-*`; single source for Input, Textarea, NumberField, Combobox, Select trigger, TagsInput, Mention, PhoneInput, etc.
- Sub-xs text: `text-2xs` (10px), `text-3xs` (8px). For badges/dense cells/status.
- Font: `font-sans`, `font-heading`, `font-mono`, `font-serif`. `font-weight-inherit` for inheriting weight.
- Opacity: `opacity-disabled` (0.6) — the canonical disabled tone (use via `disabled-state` utility, not raw `opacity-60`).
- Easing: `--ease-soft` = `cubic-bezier(0.32, 0.72, 0, 1)` — tokenized for popups/drawers (drawer animation = 400ms ease-soft).
- Shadow primitives (theme-aware, /5-grid alphas): `--shadow-glow` (1px black/5% light · -1px white/5% dark — drives `surface-glow` + `surface-glow`), `--inset-shadow-rim` (top edge highlight), `--inset-shadow-press` (active depth), `--drop-shadow-cursor` (50% black, theme-stable), `--shadow-mask` (cropper full-viewport scrim).

### Animations
`animate-skeleton`, `animate-caret-blink`, `animate-spin-around`, `animate-marquee-{left,right,up,down}` (consume `--marquee-duration`, `--marquee-gap`, `--marquee-loop-count`).

### Custom utilities — USE these instead of reinventing

**Layout / safe-area:**
- `fixed-padding` — adds `--removed-body-scroll-bar-size` to `padding-right` (scrollbar comp).
- `container` — 20px gutter, max-w 1400px ≥1400.
- `w-fill-safe` / `h-fill-safe` — `100% − 48px` / `100svh − 48px`. For drawer/sheet bodies.
- `pb-safe-4` / `pb-safe-6` — safe-area-inset-bottom + spacing(4|6). Drawer footers.
- `hide-scrollbar` / `show-scrollbar`.
- `italic-inherit`, `rounded-inherit`.

**Form input shell — DO NOT reinvent:**
- `input-shell-base` / `inputShellBase` — chrome for Input/Textarea/Select trigger/Combobox/NumberFieldGroup/InputGroup/InputOTP slot/PhoneInput/Editable/ColorPicker/DatePicker/TagsInput.
- `input-shell-state` / `inputShellState` — unified state detection (focus/invalid/disabled) via `:has()` + self selectors. One dialect; no `-has`/`-self` splits.
- Use `inputChromeClass` from `~/ui/input` (= `inputShellBase + inputShellState + w-full`) for all standard shell consumers.
- `surface-glow` — inner-edge `::before` glow on idle controls. Suppressed under focus/invalid/disabled by `inputShellState`.

**Touch / a11y:**
- `touch-target` — `::after` 44×44 floor + size-full (standalone buttons/triggers).
- `touch-target-min` — 44×44 floor only (icons inside flex rows).

**Trigger icons (composable):**
- `trigger-icons` — auto-sizes child SVGs to 4.5 (mobile) / 4 (sm+). Skips SVGs w/ explicit `size-*`.
- `trigger-icons-static` — `pointer-events: none` + `flex-shrink: 0`.
- `trigger-icons-dim` — opacity 0.8 (skipped if SVG has explicit `opacity-*`).

**Focus / invalid:**
- `focus-ring` — neutral 2px ring (most controls).
- `focus-ring-input` — ring + border swap (input shells).
- `focus-ring-destructive` — red ring.
- `invalid-chrome` — **stale name, pre-dates the AI-chat port.** The utility defined in `styles/globals.css` is `error-state`; `invalid-chrome` does not exist. New code should use `<selector>:error-state` (see `questionnaire.tsx`). Left unrenamed here because the rename touches unrelated consumers — color-only (`border-destructive ring-destructive`); consumer prefixes with the appropriate state selector (`aria-invalid:invalid-chrome`, `data-invalid:invalid-chrome`, `in-data-[invalid=true]:invalid-chrome`, `has-data-invalid:invalid-chrome`). Ring is invisible until `ring-2` lands via `focus-ring*` / `input-shell-state-*`.

**Surface:**
- `surface-glow` — `::before` inner-edge glow for popover-like rounded surfaces (cards, dialogs, popups, toasts). Consumes `--shadow-glow` (1px black/5% light · -1px white/5% dark). State-prefixable (e.g. `not-disabled:surface-glow`).

**Disabled / decorative:**
- `disabled-state` — `pointer-events:none` + `opacity: var(--opacity-disabled)`. Replaces the `[selector]:pointer-events-none [selector]:opacity-disabled` doublet (40+ sites). Bind your own selector (`disabled:`, `data-disabled:`, `aria-disabled:`, `peer-disabled:`, `has-disabled:`, `in-data-disabled:`). Form-control shells already bake this in.
- `decorative-ring` — `ring-1 ring-border` for non-focus rings (listbox outline variant, inactive surfaces).
- `autofill-no-flash` — pairs with the global `:-webkit-autofill` rule to suppress the WebKit yellow flash.

**List / menu / popover families** — canonical recipes shared across DropdownMenu, ContextMenu, Menubar, Combobox, Autocomplete, Select, Listbox, Command. Each utility has a matching TS constant in `~/ui/config/{list,menu,popover}` — **prefer importing the TS constant** in component code; the CSS utility stays for one-off class strings. Edit `~/ui/config/*`, propagates to every consumer:
- `list-row` / `listRow` — base row chrome (height, gap, transitions, `data-highlighted`, trigger-icons). Named `list-row` (not `list-item`) to avoid collision with Tailwind's built-in `list-item` (`display: list-item`) — `tailwind-merge` would strip a custom class with that name.
- `list-item-marker` / `listItemMarker` — checkbox/radio indicator inside list rows.
- `list-item-content` / `listItemContent` — `min-w-0` flex column for grid indicator variants (lets `truncate` actually shrink).
- `list-separator` / `listSeparator` — unified separator (`mx-2 my-1 h-px bg-border last:hidden`).
- `list-group-label` / `listGroupLabel` — section heading text style.
- `list-empty` / `listEmpty` — empty state text + padding (fixes CommandEmpty outlier).
- `list-search-icon` / `listSearchIcon` — `size-4.5 sm:size-4 opacity-80` for CommandInput leading icon.
- `menu-item` / `menuItem` — `list-row` + menu-specific variants (destructive/muted, `data-inset`).
- `menu-sub-trigger` / `menuSubTrigger` — submenu trigger row (matches menu-item but with `data-popup-open` styling).
- `menu-popup` / `menuPopup` — popup column wrapper (`max-h-(--available-height)` + scroll + padding).
- `menu-label` / `menuLabel` — `list-group-label` + inset padding for menus.
- `menu-shortcut` / `menuShortcut` — `<kbd>` shortcut element (right-aligned, tabular).
- `menu-switch-indicator` / `menuSwitchIndicator` + `menu-switch-thumb` / `menuSwitchThumb` — the inline switch inside `MenuCheckboxItem`.
- `popover-popup` / `popoverPopup` — base popover surface (border + bg-popover + `surface-glow` + `before:rounded-inset-lg`).
- `popover-animation-states` — Base UI `data-starting-style`/`data-ending-style` enter/exit only (no transition prop).
- `popover-animation` / `popoverAnimation` — full scale+opacity animation (`transition-[scale,opacity]` + states). For dropdown/select/combobox/autocomplete/hover-card.
- `popover-positioner` / `popoverPositioner` — `transition-[top,left,right,bottom,transform]` for size/position shifts.

**Misc:**
- `visually-hidden` (utility, distinct from `~/ui/visually-hidden` component).

### Base layer (auto-applied, no class needed)
- Scrollbar: `::-webkit-scrollbar` 1.5 size, transparent track, `bg-foreground/20` thumb (40% on hover). Firefox `scrollbar-width: thin`.
- Autofill: 600000s transition lock (no flash).
- Selection: `bg primary/24%` (text color preserved — keeps mention badges/icons visible).
- Border default: `border-border outline-ring`.
- Cursor + focus ring auto-applied to: `a`, `button`, `[role="button|checkbox|radio|menuitem|menuitemcheckbox|menuitemradio|option|tab|switch|combobox|slider|treeitem"]`. `active:brightness-80` (skipped on `aria-haspopup`). `disabled:cursor-default`.
- `code/kbd/samp/pre` — `font-mono`.

## Style contract — canonical patterns every primitive follows

COSS components in §Inventory are the reference. Match them when porting/editing anything under `components/ui/**`.

### 1. Composition
- Base UI primitive aliased `_FooPrimitive` at top, re-exported as `FooPrimitive` for escape hatch.
- Wrappers go through `useRender({ defaultTagName, props: mergeProps<...>(defaults, props), render, state })`.
- Refs flow as props — **never** `forwardRef`.
- Polymorphism via `render`, never `asChild`/`Slot`.

### 2. Variants
- `cva()` whenever a component has size/variant/intent axes (button, badge, select-trigger, alert, banner). Skip CVA when there's truly one variant.
- Variant key order: `variant`, `size`, `intent`. `defaultVariants` always set.
- Form heights: `h-field-{xs,sm,md,lg}` + `leading-field-*`. No hardcoded px on form-control roots.

### 3. `cn()` layout
Multi-line, comment-grouped, fixed order:
```
// Layout & Size
// Shape & Border
// Typography
// Transitions
// Pseudo-elements (::before / ::after)
// State (data-*, aria-*, focus-visible, hover, disabled, active)
// Responsive (sm: / md: / ...)
// Theme (dark: / not-dark:)
// Compound ([&_svg], [a,b]:..., has-[...]:...)
className,
```

### 4. Tokens & utilities — use these, never inline equivalents

| Need                               | Utility                                                                                                                                                                         | Notes                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Form-input chrome                  | `inputShellBase` + `inputShellState` from `~/ui/config/input-shell` — or `inputChromeClass` from `~/ui/input` (pre-composed)                                                    | `inputChromeClass` is the canonical shortcut for Input/Textarea/Combobox/PhoneInput/etc. Use `inputShellBase`+`inputShellState` only when customizing. CSS `input-shell-base`/`input-shell-state` still exist but TS constants are preferred.                                                                                                                                   |
| Focus ring                         | `focus-ring` (default), `focus-ring-input` (input shells), `focus-ring-destructive` (red controls)                                                                              | No raw `ring-*` chains.                                                                                                                                                                                                                                                                                                                                                        |
| Invalid styling                    | `<selector>:invalid-chrome` — color-only utility (destructive border + ring), consumer binds selector                                                                           | Pick selector by signal: `aria-invalid:invalid-chrome` (W3C self), `data-invalid:invalid-chrome` (Base UI self), `in-data-[invalid=true]:invalid-chrome` (ancestor), `aria-invalid:has-focus-visible:invalid-chrome` (wrapper carries aria-invalid, descendant focuses). Ring is invisible until `ring-2` is set by `focus-ring` / `focus-ring-input` / `input-shell-state-*`. |
| Surface glow                       | `surface-glow` + `relative` + `before:pointer-events-none before:absolute before:inset-0 before:rounded-inset-*` skeleton                                                       | On every popover-like rounded surface (popover, dialog, dropdown, hover-card, toast, action-bar).                                                                                                                                                                                                                                                                              |
| Touch targets                      | `touch-target` / `touch-target-min` — or import `touchTarget`/`touchTargetMin` from `~/ui/config/interaction`                                                                   | Coarse-pointer 44×44 floor. Prefer TS imports in `cn()` calls.                                                                                                                                                                                                                                                                                                                 |
| Trigger icons                      | `trigger-icons`, `trigger-icons-static`, `trigger-icons-dim` — or import from `~/ui/config/interaction`                                                                          | Replace `[&_svg]:size-*` chains. Prefer TS imports in `cn()` calls.                                                                                                                                                                                                                                                                                                            |
| Disabled chrome                    | `disabled-state` bound to `disabled:` / `data-disabled:` / `aria-disabled:` / etc.                                                                                              | Replaces `pointer-events-none opacity-disabled` doublet. Skip on form-control shells (already bake it in).                                                                                                                                                                                                                                                                     |
| List / menu / popover rows         | TS constants from `~/ui/config/{list,menu,popover}` — CSS utility fallback: `list-row` / `menu-item` / `popover-popup` / etc. (full list under §Custom utilities)               | Prefer TS imports. Don't reinvent row/popup chrome. Edit `~/ui/config/*`, every consumer updates.                                                                                                                                                                                                                                                                              |
| Spacing inside 1px-bordered shells | `p-inset-{1,1.5,2,2.5,3,3.5,4}` (+ axis variants)                                                                                                                               | Plain `p-2`/`p-3` only for non-shell containers. Never `p-[10px]`.                                                                                                                                                                                                                                                                                                             |
| Easing                             | `ease-soft` / `var(--ease-soft)` for popups/drawers                                                                                                                             | No raw cubic-bezier literals.                                                                                                                                                                                                                                                                                                                                                  |
| Inner glow / depth                 | `var(--shadow-glow)` (or via `surface-glow` / `surface-glow`), `inset-shadow-(--inset-shadow-rim)`, `inset-shadow-(--inset-shadow-press)`, `drop-shadow-(--drop-shadow-cursor)` | Theme-aware, /5-grid alphas. Don't hand-author shadow chains.                                                                                                                                                                                                                                                                                                                  |
| Sizing                             | Tailwind v4 scale (`h-65` not `h-[260px]`)                                                                                                                                      | Arbitrary brackets only for off-scale or dynamic values (`var(...)`, `calc(...)`).                                                                                                                                                                                                                                                                                             |

### 5. State selectors
Order: `data-*` (Base UI) → `aria-*` → pseudo (`:focus-visible`, `:disabled`, `:hover`, `:active`) → compound `[&_*]` → `[a,b]:` groups.

### 6. Disabled
- Base UI primitives emit `data-disabled` automatically — style with `data-disabled:*`.
- Custom roots that don't inherit it: emit via `useRender`'s `state` object (`...(disabled && { disabled: "" })`). This is the canonical Base UI data-attribute idiom, not redundancy.

### 7. Types & exports
- `Omit<...>` to drop conflicting primitive props (e.g. `size`).
- `interface FooProps extends useRender.ComponentProps<"...">` for plain wrappers.
- Discriminated unions for mutually-exclusive APIs.
- Derive types (`Pick`/`Omit`/`Awaited`) — never recreate. NO enums — `as const`.
- No `displayName` (function-name inference). Named exports only; no barrel re-exports except documented carve-outs.

### 8. Imports order
Base UI → React → CVA → icons → `~/lib/cn` → `~/utils/*` → `~/ui/lib/*` (shared UI helpers: compose-refs, ui-types, progress-validation, geometry-utils) → `~/ui/config/*` → sibling `~/ui/*`.

Note: `lib/` now contains only `cn.ts`. Other UI helpers moved to `~/ui/lib/*` (shared) or alongside their sole consumer (`color-picker/utils`, etc.). General utilities live under `~/utils/*` (id, errors, logger, try-catch, …).
