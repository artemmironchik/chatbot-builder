import "~/styles/globals.css";

import type { Metadata } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { type PropsWithChildren, Suspense } from "react";

import { Header } from "~/components/layout/header";
import { AuthProvider } from "~/components/providers/auth-provider";
import { HotkeysProvider } from "~/components/providers/hotkeys-provider";
import { ThemeProvider } from "~/components/providers/theme";

import { ToastProvider } from "~/ui/toast";
import { TooltipProvider } from "~/ui/tooltip";

import { cn } from "~/lib/cn";

import { FONT_FAMILY } from "~/styles/fonts";

export const metadata: Metadata = {
  applicationName: "Askumo",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  description:
    "Turn your company knowledge into clear, source-backed answers for your customers.",
  title: "Askumo — helpful answers from your knowledge",
};

export default function RootLayout({ children }: Readonly<PropsWithChildren>) {
  return (
    <html
      className={cn("antialiased", FONT_FAMILY)}
      lang="en"
      suppressHydrationWarning
    >
      <body className="relative">
        <NuqsAdapter>
          <AuthProvider>
            <HotkeysProvider>
              <ThemeProvider>
                <TooltipProvider>
                  <ToastProvider position="bottom-left">
                    <div className="relative isolate flex min-h-svh flex-col">
                      <Suspense fallback={null}>
                        <Header />
                      </Suspense>
                      {children}
                    </div>
                  </ToastProvider>
                </TooltipProvider>
              </ThemeProvider>
            </HotkeysProvider>
          </AuthProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
