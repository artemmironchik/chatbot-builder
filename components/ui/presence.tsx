"use client";

import { type ReactElement, useEffect, useRef, useState } from "react";

interface PresenceProps {
  children: ReactElement | ((props: { present: boolean }) => ReactElement);
  present: boolean;
}

export function Presence({ children, present }: PresenceProps) {
  const [mounted, setMounted] = useState(present);
  const prevPresentRef = useRef(present);

  useEffect(() => {
    const wasMounted = prevPresentRef.current;
    const hasMounted = present;

    if (hasMounted) {
      setMounted(true);
    } else if (wasMounted && !hasMounted) {
      setMounted(false);
    }

    prevPresentRef.current = present;
  }, [present]);

  if (!mounted) return null;

  return typeof children === "function"
    ? children({ present: mounted && present })
    : children;
}
