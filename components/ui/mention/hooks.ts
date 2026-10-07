import { useHotkey } from "@tanstack/react-hotkeys";
import { type RefObject, useEffect } from "react";

import { useAsRef } from "~/hooks/use-as-ref";

export function useDismiss(params: {
  enabled: boolean;
  floatingRef: RefObject<HTMLElement | null>;
  referenceRef: RefObject<Element | null>;
  onDismiss: () => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: MouseEvent | TouchEvent) => void;
}) {
  const {
    enabled,
    floatingRef,
    referenceRef,
    onDismiss,
    onEscapeKeyDown,
    onPointerDownOutside,
  } = params;
  const onDismissRef = useAsRef(onDismiss);
  const onEscapeRef = useAsRef(onEscapeKeyDown);
  const onOutsideRef = useAsRef(onPointerDownOutside);

  useEffect(() => {
    if (!enabled) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (floatingRef.current?.contains(target)) return;
      if (referenceRef.current?.contains(target)) return;
      onOutsideRef.current?.(event);
      if (event.defaultPrevented) return;
      onDismissRef.current();
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [enabled, floatingRef, onDismissRef, onOutsideRef, referenceRef]);

  useHotkey(
    "Escape",
    (event) => {
      onEscapeRef.current?.(event);
      if (event.defaultPrevented) return;
      onDismissRef.current();
    },
    { conflictBehavior: "allow", enabled, ignoreInputs: false }
  );
}

export function useScrollLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [enabled]);
}
