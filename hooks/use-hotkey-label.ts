"use client";

import { formatForDisplay } from "@tanstack/react-hotkeys";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function useHotkeyLabel(hotkey: string): string {
  return useSyncExternalStore(
    subscribe,
    () => formatForDisplay(hotkey),
    () => ""
  );
}
