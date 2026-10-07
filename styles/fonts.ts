import { Inter, Lora } from "next/font/google";
import localFont from "next/font/local";

import { cn } from "~/lib/cn";

// Reference: how a local variable font is wired via next/font/local. Not
// bound to any Tailwind token — kept as the canonical example. The app sans is
// Inter (below).
const _GEIST_SANS = localFont({
  src: "../public/fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

// App-wide sans. `variable: "--font-sans"` sets the CSS var that the
// `@theme inline` block in globals.css resolves `font-sans` against.
const INTER = Inter({ subsets: ["latin"], variable: "--font-sans" });

const LORA = Lora({ subsets: ["latin"], variable: "--font-serif" });

export const FONT_FAMILY = cn(INTER.variable, LORA.variable);
