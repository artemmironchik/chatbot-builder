// Resolve the design system's CSS tokens to concrete values (both themes) and
// emit docs/design-tokens.json in W3C DTCG shape. Feeds the Figma variable
// build and any other tool that needs machine-readable tokens.
//
// WHY a browser: our tokens are computed — color-mix(), --alpha(), calc(),
// and Tailwind palette refs (styles/globals.css). Only a real engine resolves
// them. We read getComputedStyle off a probe element rather than parse CSS.
//
// USAGE (dev server must be running — user starts it separately):
//   playwright-cli goto http://localhost:3111/showcase
//   playwright-cli run-code "$(node scripts/export-design-tokens.mjs --emit-fn)" > /dev/null
// In practice this file is consumed two ways:
//   1. `--emit-fn`  prints the browser resolver as an async fn string for
//      `playwright-cli run-code` (returns the token JSON, which we write out).
//   2. imported     TOKENS / RESOLVER_SOURCE / buildDoc() for a Node runner.
//
// See docs/plans/we-need-some-sort-bubbly-catmull.md (Layer 1).

// --- Token inventory (curated for Figma; animations/keyframes/easings excluded).
// Names are the registered `--color-*` / `--radius-*` / etc. from the
// `@theme inline` block in styles/globals.css. `dimension` tokens are resolved
// as computed lengths (px); `color` as computed rgb(); `fontFamily` as string.
export const TOKENS = {
  color: [
    "background",
    "foreground",
    "primary",
    "primary-foreground",
    "secondary",
    "secondary-foreground",
    "muted",
    "muted-foreground",
    "placeholder",
    "accent",
    "accent-foreground",
    "destructive",
    "destructive-foreground",
    "destructive-on-fill",
    "info",
    "info-foreground",
    "success",
    "success-foreground",
    "warning",
    "warning-foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
    "code",
    "code-foreground",
    "code-highlight",
    "border",
    "input",
    "ring",
    "field-track",
    "field-range",
    "chart-1",
    "chart-2",
    "chart-3",
    "chart-4",
    "chart-5",
    "sidebar",
    "sidebar-foreground",
    "sidebar-primary",
    "sidebar-primary-foreground",
    "sidebar-accent",
    "sidebar-accent-foreground",
    "sidebar-border",
    "sidebar-ring",
    "overlay",
    "surface-tint",
    "surface-tint-strong",
  ],
  // Resolved as computed px via `--radius-*` / `--spacing-field-*` / `--text-*`.
  dimension: {
    // ponytail: only radii with a generated `rounded-*` utility resolve at
    // runtime. 3xl/4xl are defined in @theme but unused, so no utility is
    // emitted and they read 0px. Excluded. Add back (compute --radius * 2.2 /
    // * 2.6 = 22/26px) if the design system starts using them.
    radius: ["xxs", "xs", "sm", "md", "lg", "xl", "2xl"],
    field: ["xs", "sm", "md", "lg"], // form-control heights
    text: ["2xs", "3xs"], // custom sub-xs sizes; rest is Tailwind default
  },
  fontFamily: ["sans", "serif"], // bound families (heading/mono fall to system)
};

// Browser-side resolver. Serialized to a string for playwright-cli run-code.
// Kept as a plain function so it can also run under a Node playwright runner.
// `probe` reads computed values; colors resolve via `color` (any color prop
// works), dimensions via a fresh element sized by the var, fonts via
// getPropertyValue on :root.
function resolveTokens(tokenSpec) {
  const root = document.documentElement;

  // Normalize any computed color (lab/oklch/rgb/color-mix output) to #rrggbb
  // or #rrggbbaa via a canvas — Figma variables want hex, and our palette
  // resolves to lab()/oklch() which Figma can't ingest directly.
  const ctx = document.createElement("canvas").getContext("2d");
  function toHex(cssColor) {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = cssColor; // browser parses & normalizes
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const h = (n) => n.toString(16).padStart(2, "0");
    return a === 255
      ? `#${h(r)}${h(g)}${h(b)}`
      : `#${h(r)}${h(g)}${h(b)}${h(a)}`;
  }

  // Tailwind v4 `@theme` tokens are NOT emitted as live custom properties on
  // :root — they only exist as inputs to generated utilities. So we resolve by
  // (a) colors: `var(--color-NAME, var(--NAME))` — theme token, else raw
  // :root/.dark var (covers alpha-composed --color-* AND base semantic vars);
  // (b) dimensions: apply the real Tailwind utility class and read the computed
  // property (immune to which vars are emitted).
  // These tokens exist ONLY as alpha-composed `--color-*` (e.g. --input =
  // --color-input = input/10%). Tailwind does NOT emit them as live vars, so
  // `var(--color-input)` is empty and the raw-var fallback grabs the WRONG
  // solid base. Resolve them through their real utility instead (correct alpha).
  const UTIL_OVERRIDE = {
    input: ["border-input", "borderTopColor"],
    ring: ["ring-2 ring-ring", "outlineColor"],
    "field-track": ["bg-field-track", "backgroundColor"],
    placeholder: ["text-placeholder", "color"],
  };

  function readColor(name) {
    let raw;
    if (UTIL_OVERRIDE[name]) {
      const [cls, prop] = UTIL_OVERRIDE[name];
      raw = probeUtil(cls, prop);
    }
    if (!raw || raw === "rgba(0, 0, 0, 0)") {
      const el = document.createElement("span");
      el.style.color = `var(--color-${name}, var(--${name}))`;
      root.appendChild(el);
      raw = getComputedStyle(el).color; // lab()/oklch()/rgb()
      el.remove();
    }
    return toHex(raw);
  }

  function probeUtil(cls, prop) {
    const el = document.createElement("span");
    el.className = cls;
    el.style.position = "absolute";
    el.style.visibility = "hidden";
    root.appendChild(el);
    const v = getComputedStyle(el)[prop];
    el.remove();
    return v;
  }

  function readVar(varName) {
    return getComputedStyle(root).getPropertyValue(varName).trim();
  }

  const out = { color: {}, radius: {}, field: {}, text: {}, fontFamily: {} };

  for (const name of tokenSpec.color) out.color[name] = readColor(name);
  for (const name of tokenSpec.dimension.radius) {
    out.radius[name] = probeUtil(`rounded-${name}`, "borderTopLeftRadius");
  }
  for (const name of tokenSpec.dimension.field) {
    out.field[name] = probeUtil(`h-field-${name}`, "height");
  }
  for (const name of tokenSpec.dimension.text) {
    out.text[name] = probeUtil(`text-${name}`, "fontSize");
  }
  for (const name of tokenSpec.fontFamily) {
    // font vars ARE live (set by next/font on <html>), read directly.
    out.fontFamily[name] = readVar(`--font-${name}`);
  }
  return out;
}

// Produce the run-code payload: an async fn that toggles both themes and
// returns { light, dark }. `page` is provided by playwright-cli run-code.
export const RESOLVER_SOURCE = `async (page) => {
  const spec = ${JSON.stringify(TOKENS)};
  const resolve = ${resolveTokens.toString()};
  const grab = async () => await page.evaluate(resolve, spec);

  await page.evaluate(() => document.documentElement.classList.remove("dark"));
  const light = await grab();
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  const dark = await grab();
  await page.evaluate(() => document.documentElement.classList.remove("dark"));
  return { light, dark };
}`;

// Shape resolved values into a W3C DTCG document. One entry per token; light
// and dark grouped under $extensions.modes (DTCG has no native mode concept).
export function buildDoc(resolved) {
  const doc = {
    $description: "UX-MIND design tokens, resolved from the live themed app.",
    color: {},
    radius: {},
    field: {},
    text: {},
    fontFamily: {},
  };
  for (const name of TOKENS.color) {
    doc.color[name] = {
      $type: "color",
      $value: resolved.light.color[name],
      $extensions: {
        modes: {
          light: resolved.light.color[name],
          dark: resolved.dark.color[name],
        },
      },
    };
  }
  const dim = (group, names, get) => {
    for (const name of names) {
      doc[group][name] = {
        $type: "dimension",
        $value: get(resolved.light, name),
      };
    }
  };
  dim("radius", TOKENS.dimension.radius, (m, n) => m.radius[n]);
  dim("field", TOKENS.dimension.field, (m, n) => m.field[n]);
  dim("text", TOKENS.dimension.text, (m, n) => m.text[n]);
  for (const name of TOKENS.fontFamily) {
    doc.fontFamily[name] = {
      $type: "fontFamily",
      $value: resolved.light.fontFamily[name],
    };
  }
  return doc;
}

// Self-check: every color concrete (no var(/color-mix), both modes present,
// counts match. Throws on failure. Runs when given a resolved object.
export function assertResolved(resolved) {
  for (const mode of ["light", "dark"]) {
    if (!resolved[mode]) throw new Error(`missing mode: ${mode}`);
    for (const name of TOKENS.color) {
      const v = resolved[mode].color[name];
      if (!(v && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v))) {
        throw new Error(
          `unresolved color ${mode}/${name}: ${JSON.stringify(v)}`
        );
      }
    }
  }
  const cLight = Object.keys(resolved.light.color).length;
  if (cLight !== TOKENS.color.length) {
    throw new Error(`color count ${cLight} != ${TOKENS.color.length}`);
  }
  // Dimensions must be non-zero px (light mode is source of truth for these).
  const dims = {
    radius: TOKENS.dimension.radius,
    field: TOKENS.dimension.field,
    text: TOKENS.dimension.text,
  };
  for (const [group, names] of Object.entries(dims)) {
    for (const name of names) {
      const v = resolved.light[group][name];
      if (!(v && /^[0-9.]+px$/.test(v)) || Number.parseFloat(v) === 0) {
        throw new Error(`bad ${group}/${name}: ${JSON.stringify(v)}`);
      }
    }
  }
  return true;
}

// CLI modes:
//   --emit-fn   print the run-code resolver string (for playwright-cli run-code)
//   --write     read resolved { light, dark } JSON from stdin, validate,
//               write docs/design-tokens.json
//
// Refresh pipeline (dev server must be running on :3111):
//   playwright-cli goto http://localhost:3111/showcase
//   playwright-cli run-code "$(node scripts/export-design-tokens.mjs --emit-fn)" \
//     | node scripts/export-design-tokens.mjs --write
if (process.argv.includes("--emit-fn")) {
  process.stdout.write(RESOLVER_SOURCE);
} else if (process.argv.includes("--write")) {
  const { readFileSync, writeFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const { dirname, join } = await import("node:path");

  const raw = readFileSync(0, "utf8"); // stdin
  // playwright-cli run-code prints the return value under a `### Result` line,
  // followed by other markdown sections. Take the JSON on the line(s) right
  // after `### Result`, up to the next `### ` heading.
  const marker = raw.indexOf("### Result");
  const body = marker === -1 ? raw : raw.slice(marker + "### Result".length);
  const end = body.indexOf("\n### ");
  const jsonText = (end === -1 ? body : body.slice(0, end)).trim();
  const resolved = JSON.parse(jsonText);

  assertResolved(resolved);
  const doc = buildDoc(resolved);

  const here = dirname(fileURLToPath(import.meta.url));
  const outPath = join(here, "..", "docs", "design-tokens.json");
  writeFileSync(outPath, `${JSON.stringify(doc, null, 2)}\n`);
  process.stderr.write(
    `wrote ${outPath} — ${TOKENS.color.length} colors (light+dark), ` +
      `${TOKENS.dimension.radius.length} radii, ${TOKENS.dimension.field.length} field, ` +
      `${TOKENS.dimension.text.length} text, ${TOKENS.fontFamily.length} fonts\n`
  );
}
