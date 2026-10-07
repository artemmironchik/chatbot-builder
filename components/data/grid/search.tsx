"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { ChevronDownIcon, ChevronUpIcon, XIcon } from "lucide-react";
import {
  type ChangeEvent,
  memo,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
} from "react";

import type { SearchState } from "~/components/data/grid/types";

import { Button } from "~/ui/button";
import { Input } from "~/ui/input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useDebouncedCallback } from "~/hooks/use-debounced-callback";

interface DataGridSearchProps extends SearchState {}

// kept memo: custom comparator skips re-render when search is closed; without
// it the search panel re-renders on every grid state change (Compiler can't
// replicate open-state gating)
export const DataGridSearch = memo(DataGridSearchImpl, (prev, next) => {
  if (prev.searchOpen !== next.searchOpen) return false;

  if (!next.searchOpen) return true;

  if (
    prev.searchQuery !== next.searchQuery ||
    prev.matchIndex !== next.matchIndex
  ) {
    return false;
  }

  if (prev.searchMatches.length !== next.searchMatches.length) return false;

  for (let i = 0; i < prev.searchMatches.length; i++) {
    const prevMatch = prev.searchMatches[i];
    const nextMatch = next.searchMatches[i];

    if (!(prevMatch && nextMatch)) return false;

    if (
      prevMatch.rowIndex !== nextMatch.rowIndex ||
      prevMatch.columnId !== nextMatch.columnId
    ) {
      return false;
    }
  }

  return true;
});

function DataGridSearchImpl({
  searchMatches,
  matchIndex,
  searchOpen,
  onSearchOpenChange,
  searchQuery,
  onSearchQueryChange,
  onSearch,
  onNavigateToNextMatch,
  onNavigateToPrevMatch,
}: DataGridSearchProps) {
  const propsRef = useAsRef({
    onNavigateToNextMatch,
    onNavigateToPrevMatch,
    onSearch,
    onSearchOpenChange,
    onSearchQueryChange,
  });

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [searchOpen]);

  useHotkey(
    "Escape",
    () => {
      propsRef.current.onSearchOpenChange(false);
    },
    {
      conflictBehavior: "allow",
      enabled: searchOpen,
      preventDefault: true,
    }
  );

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      event.stopPropagation();

      if (event.key === "Enter") {
        event.preventDefault();
        if (event.shiftKey) {
          propsRef.current.onNavigateToPrevMatch();
        } else {
          propsRef.current.onNavigateToNextMatch();
        }
      }
    },
    [propsRef]
  );

  const debouncedSearch = useDebouncedCallback((query: string) => {
    propsRef.current.onSearch(query);
  }, 150);

  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      propsRef.current.onSearchQueryChange(value);
      debouncedSearch(value);
    },
    [propsRef, debouncedSearch]
  );

  const onTriggerPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      // prevent implicit pointer capture
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.hasPointerCapture(event.pointerId)) {
        target.releasePointerCapture(event.pointerId);
      }

      // Only prevent default if we're not clicking on the input
      // This allows text selection in the input while still preventing focus stealing elsewhere
      if (
        event.button === 0 &&
        event.ctrlKey === false &&
        event.pointerType === "mouse" &&
        !(event.target instanceof HTMLInputElement)
      ) {
        event.preventDefault();
      }
    },
    []
  );

  const onPrevMatchPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) =>
      onTriggerPointerDown(event),
    [onTriggerPointerDown]
  );

  const onNextMatchPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) =>
      onTriggerPointerDown(event),
    [onTriggerPointerDown]
  );

  const onClose = useCallback(() => {
    propsRef.current.onSearchOpenChange(false);
  }, [propsRef]);

  const onPrevMatch = useCallback(() => {
    propsRef.current.onNavigateToPrevMatch();
  }, [propsRef]);

  const onNextMatch = useCallback(() => {
    propsRef.current.onNavigateToNextMatch();
  }, [propsRef]);

  if (!searchOpen) return null;

  return (
    <div
      className="fade-in-0 slide-in-from-top-2 absolute inset-e-4 top-4 z-50 flex animate-in flex-col gap-2 rounded-lg border bg-background p-2 shadow-lg"
      data-slot="grid-search"
      role="search"
    >
      <div className="flex items-center gap-2">
        <Input
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          className="w-64"
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder="Find in table..."
          ref={inputRef}
          size="sm"
          spellCheck={false}
          value={searchQuery}
        />
        <div className="flex items-center gap-1">
          <Button
            aria-label="Previous match"
            disabled={searchMatches.length === 0}
            onClick={onPrevMatch}
            onPointerDown={onPrevMatchPointerDown}
            size="sm"
            variant="ghost"
          >
            <ChevronUpIcon />
          </Button>
          <Button
            aria-label="Next match"
            disabled={searchMatches.length === 0}
            onClick={onNextMatch}
            onPointerDown={onNextMatchPointerDown}
            size="sm"
            variant="ghost"
          >
            <ChevronDownIcon />
          </Button>
          <Button
            aria-label="Close search"
            onClick={onClose}
            size="sm"
            variant="ghost"
          >
            <XIcon />
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-1 whitespace-nowrap text-muted-foreground text-xs">
        {searchMatches.length > 0 ? (
          <span>
            {matchIndex + 1} of {searchMatches.length}
          </span>
        ) : searchQuery ? (
          <span>No results</span>
        ) : (
          <span>Type to search</span>
        )}
      </div>
    </div>
  );
}
