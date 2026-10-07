"use client";

import { useCallback, useEffect, useState } from "react";
import { useEventListener } from "usehooks-ts";

export const useIsPageScrolled = () => {
  const [isPageScrolled, setIsPageScrolled] = useState(false);

  // kept useCallback: stable dep for the useEffect([isSticky]) below — without
  // it, the initial scroll-check effect would re-fire on every render
  // (useEventListener handles handler-identity changes via internal ref, but
  // the useEffect dep is the real reason)
  const isSticky = useCallback(() => {
    const scrollTop = window.scrollY;
    setIsPageScrolled(scrollTop >= 1);
  }, []);

  useEffect(() => {
    isSticky();
  }, [isSticky]);

  useEventListener("scroll", isSticky);

  return isPageScrolled;
};
