"use client";

import { HotkeysProvider as TanstackHotkeysProvider } from "@tanstack/react-hotkeys";
import type { PropsWithChildren } from "react";

export function HotkeysProvider({ children }: PropsWithChildren) {
  return (
    <TanstackHotkeysProvider
      defaultOptions={{ hotkey: { preventDefault: false } }}
    >
      {children}
    </TanstackHotkeysProvider>
  );
}
