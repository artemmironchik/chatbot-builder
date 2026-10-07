"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { SearchIcon, XIcon } from "lucide-react";
import {
  type ChangeEvent,
  Fragment,
  memo,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import { DATA_GRID_HOTKEYS } from "~/components/data/grid/hotkey-registry";

import { Button } from "~/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/ui/dialog";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "~/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "~/ui/input-group";
import { Kbd, KbdGroup } from "~/ui/kbd";
import { Separator } from "~/ui/separator";

interface ShortcutGroup {
  shortcuts: Array<{
    keys: string[];
    description: string;
  }>;
  title: string;
}

interface DataGridKeyboardShortcutsProps {
  enablePaste?: boolean;
  enableRowAdd?: boolean;
  enableRowsDelete?: boolean;
  enableSearch?: boolean;
  enableUndoRedo?: boolean;
}

// kept memo: custom comparator gates re-render on enable-flags only — avoids
// re-renders on every parent grid state change (Compiler only handles default
// Object.is, not domain-specific flag diffs)
export const DataGridKeyboardShortcuts = memo(
  DataGridKeyboardShortcutsImpl,
  (prev, next) =>
    prev.enableSearch === next.enableSearch &&
    prev.enableUndoRedo === next.enableUndoRedo &&
    prev.enablePaste === next.enablePaste &&
    prev.enableRowAdd === next.enableRowAdd &&
    prev.enableRowsDelete === next.enableRowsDelete
);

function DataGridKeyboardShortcutsImpl({
  enableSearch = false,
  enableUndoRedo = false,
  enablePaste = false,
  enableRowAdd = false,
  enableRowsDelete = false,
}: DataGridKeyboardShortcutsProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const isMac =
    typeof navigator === "undefined"
      ? false
      : /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);

  const modKey = isMac ? "⌘" : "Ctrl";

  const onOpenChange = useCallback((isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setInput("");
    }
  }, []);

  const onInputChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setInput(event.target.value);
  }, []);

  const shortcutGroups: ShortcutGroup[] = useMemo(
    () => [
      {
        shortcuts: [
          { description: "Navigate between cells", keys: ["↑", "↓", "←", "→"] },
          { description: "Move to next cell", keys: ["Tab"] },
          { description: "Move to previous cell", keys: ["Shift", "Tab"] },
          { description: "Move to first column", keys: ["Home"] },
          { description: "Move to last column", keys: ["End"] },
          {
            description: "Move to first row (same column)",
            keys: [modKey, "↑"],
          },
          {
            description: "Move to last row (same column)",
            keys: [modKey, "↓"],
          },
          {
            description: "Move to first column (same row)",
            keys: [modKey, "←"],
          },
          {
            description: "Move to last column (same row)",
            keys: [modKey, "→"],
          },
          { description: "Move to first cell", keys: [modKey, "Home"] },
          { description: "Move to last cell", keys: [modKey, "End"] },
          { description: "Move up one page", keys: ["PgUp"] },
          { description: "Move down one page", keys: ["PgDn"] },
          { description: "Scroll up one page", keys: ["⌥", "↑"] },
          { description: "Scroll down one page", keys: ["⌥", "↓"] },
          {
            description: "Scroll left one page of columns",
            keys: ["⌥", "PgUp"],
          },
          {
            description: "Scroll right one page of columns",
            keys: ["⌥", "PgDn"],
          },
        ],
        title: "Navigation",
      },
      {
        shortcuts: [
          { description: "Extend selection", keys: ["Shift", "↑↓←→"] },
          {
            description: "Select to top of table",
            keys: [modKey, "Shift", "↑"],
          },
          {
            description: "Select to bottom of table",
            keys: [modKey, "Shift", "↓"],
          },
          {
            description: "Select to first column",
            keys: [modKey, "Shift", "←"],
          },
          {
            description: "Select to last column",
            keys: [modKey, "Shift", "→"],
          },
          { description: "Select all cells", keys: [modKey, "A"] },
          { description: "Toggle cell selection", keys: [modKey, "Click"] },
          { description: "Select range", keys: ["Shift", "Click"] },
          { description: "Clear selection", keys: ["Esc"] },
        ],
        title: "Selection",
      },
      {
        shortcuts: [
          { description: "Start editing cell", keys: ["Enter"] },
          { description: "Start editing cell", keys: ["F2"] },
          { description: "Start editing cell", keys: ["Double Click"] },
          ...(enableRowAdd
            ? [{ description: "Insert row below", keys: ["Shift", "Enter"] }]
            : []),
          { description: "Copy selected cells", keys: [modKey, "C"] },
          { description: "Cut selected cells", keys: [modKey, "X"] },
          ...(enablePaste
            ? [{ description: "Paste cells", keys: [modKey, "V"] }]
            : []),
          { description: "Clear selected cells", keys: ["Delete"] },
          { description: "Clear selected cells", keys: ["Backspace"] },
          ...(enableRowsDelete
            ? [
                {
                  description: "Delete selected rows",
                  keys: [modKey, "Backspace"],
                },
                {
                  description: "Delete selected rows",
                  keys: [modKey, "Delete"],
                },
              ]
            : []),
          ...(enableUndoRedo
            ? [
                { description: "Undo last action", keys: [modKey, "Z"] },
                {
                  description: "Redo last action",
                  keys: [modKey, "Shift", "Z"],
                },
              ]
            : []),
        ],
        title: "Editing",
      },
      ...(enableSearch
        ? [
            {
              shortcuts: [
                { description: "Open search", keys: [modKey, "F"] },
                { description: "Next match", keys: ["Enter"] },
                { description: "Previous match", keys: ["Shift", "Enter"] },
                { description: "Close search", keys: ["Esc"] },
              ],
              title: "Search",
            },
          ]
        : []),
      {
        shortcuts: [
          {
            description: "Toggle the filter menu",
            keys: [modKey, "Shift", "F"],
          },
          { description: "Remove filter (when focused)", keys: ["Backspace"] },
          { description: "Remove filter (when focused)", keys: ["Delete"] },
        ],
        title: "Filtering",
      },
      {
        shortcuts: [
          {
            description: "Toggle the sort menu",
            keys: [modKey, "Shift", "S"],
          },
          { description: "Remove sort (when focused)", keys: ["Backspace"] },
          { description: "Remove sort (when focused)", keys: ["Delete"] },
        ],
        title: "Sorting",
      },
      {
        shortcuts: [
          { description: "Show keyboard shortcuts", keys: [modKey, "/"] },
        ],
        title: "General",
      },
    ],
    [
      modKey,
      enableSearch,
      enableUndoRedo,
      enablePaste,
      enableRowAdd,
      enableRowsDelete,
    ]
  );

  const filteredGroups = useMemo(() => {
    if (!input.trim()) return shortcutGroups;

    const query = input.toLowerCase();
    return shortcutGroups
      .map((group) => ({
        ...group,
        shortcuts: group.shortcuts.filter(
          (shortcut) =>
            shortcut.description.toLowerCase().includes(query) ||
            shortcut.keys.some((key) => key.toLowerCase().includes(query))
        ),
      }))
      .filter((group) => group.shortcuts.length > 0);
  }, [shortcutGroups, input]);

  useHotkey(DATA_GRID_HOTKEYS.showHelp, () => setOpen(true), {
    preventDefault: true,
  });

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent
        className="max-w-2xl px-0"
        initialFocus={inputRef}
        showCloseButton={false}
      >
        <DialogClose
          className="absolute inset-e-6 top-6"
          render={<Button size="xs" variant="ghost" />}
        >
          <XIcon />
        </DialogClose>
        <DialogHeader className="px-6">
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription className="sr-only">
            Use these keyboard shortcuts to navigate and interact with the data
            grid more efficiently.
          </DialogDescription>
        </DialogHeader>
        <div className="px-6">
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              onChange={onInputChange}
              placeholder="Search shortcuts..."
              ref={inputRef}
              size="sm"
              value={input}
            />
          </InputGroup>
        </div>
        <Separator className="mx-auto data-[orientation=horizontal]:w-fill-safe" />
        <div className="h-[40svh] overflow-y-auto px-6">
          {filteredGroups.length === 0 ? (
            <Empty className="h-full">
              <EmptyMedia variant="icon">
                <SearchIcon />
              </EmptyMedia>
              <EmptyTitle>No shortcuts found</EmptyTitle>
              <EmptyDescription>
                Try searching for a different term.
              </EmptyDescription>
            </Empty>
          ) : (
            <div className="flex flex-col gap-6">
              {filteredGroups.map((shortcutGroup) => (
                <div className="flex flex-col gap-2" key={shortcutGroup.title}>
                  <h3 className="font-semibold text-foreground text-sm">
                    {shortcutGroup.title}
                  </h3>
                  <div className="divide-y divide-border rounded-md border">
                    {shortcutGroup.shortcuts.map((shortcut, index) => (
                      <ShortcutCard
                        description={shortcut.description}
                        key={index}
                        keys={shortcut.keys}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ShortcutCard({
  keys,
  description,
}: ShortcutGroup["shortcuts"][number]) {
  return (
    <div className="flex items-center gap-4 px-3 py-2">
      <span className="flex-1 text-sm">{description}</span>
      <KbdGroup className="shrink-0">
        {keys.map((key, index) => (
          <Fragment key={key}>
            {index > 0 && (
              <span className="text-muted-foreground text-xs">+</span>
            )}
            <Kbd>{key}</Kbd>
          </Fragment>
        ))}
      </KbdGroup>
    </div>
  );
}
