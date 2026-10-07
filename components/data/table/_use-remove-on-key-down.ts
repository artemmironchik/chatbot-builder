import type { KeyboardEvent as ReactKeyboardEvent } from "react";

const REMOVE_SHORTCUTS = ["backspace", "delete"];

interface UseRemoveOnKeyDownArgs {
  enabled?: boolean;
  onRemove: () => void;
}

/**
 * Backspace/Delete handler shared by filter-list, filter-menu, and sort-list
 * row items. Ignores typing in inputs/textareas and bails out when `enabled`
 * is false (e.g. a child popover is open).
 */
export function useRemoveOnKeyDown({
  enabled = true,
  onRemove,
}: UseRemoveOnKeyDownArgs) {
  return (event: ReactKeyboardEvent<HTMLElement>) => {
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    if (!enabled) return;

    if (REMOVE_SHORTCUTS.includes(event.key.toLowerCase())) {
      event.preventDefault();
      onRemove();
    }
  };
}
