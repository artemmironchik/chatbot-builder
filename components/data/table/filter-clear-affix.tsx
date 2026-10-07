"use client";

import { XCircleIcon } from "lucide-react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
} from "react";

import { Button } from "~/ui/button";

interface FilterClearAffixProps {
  label: string;
  onClear: () => void;
}

// Rendered as a <span role="button"> because the outer PopoverTrigger /
// DropdownMenuTrigger is already a <button>; nesting real buttons is invalid
// DOM. Base UI's `useRender` swaps the tag while preserving Button variant
// classes (focus ring, size, rounded, icon sizing, tap target).
export function FilterClearAffix({ label, onClear }: FilterClearAffixProps) {
  const onClick = (event: ReactMouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    onClear();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      onClear();
    }
  };

  return (
    <Button
      aria-label={label}
      className="hover:text-destructive"
      onClick={onClick}
      onKeyDown={onKeyDown}
      render={<span role="button" tabIndex={0} />}
      size="icon-bare"
      variant="link"
    >
      <XCircleIcon />
    </Button>
  );
}
