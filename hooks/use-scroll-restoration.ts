"use client";

import { useEffect, useEffectEvent } from "react";

export function useScrollRestoration(
  key: string,
  getEl?: () => HTMLElement | null
) {
  const onScroll = useEffectEvent(() => {
    const el = getEl?.() ?? null;
    sessionStorage.setItem(key, String(el ? el.scrollTop : window.scrollY));
  });

  useEffect(() => {
    const el = getEl?.() ?? null;
    const stored = sessionStorage.getItem(key);

    if (stored) {
      const pos = Number(stored);
      // double-raf: let React finish rendering before scrolling
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (el) el.scrollTop = pos;
          else window.scrollTo(0, pos);
        });
      });
    }

    const target: EventTarget = el ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, [key, getEl]);
}
