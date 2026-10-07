"use client";

import { type ReactNode, useSyncExternalStore } from "react";

interface ClientOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

function subscribe() {
  return () => {};
}

function getSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function ClientOnly({ children, fallback = null }: ClientOnlyProps) {
  const mounted = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  if (!mounted) return fallback;

  return children;
}
