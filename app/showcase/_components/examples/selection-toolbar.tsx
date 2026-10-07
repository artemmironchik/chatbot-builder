"use client";

import {
  BoldIcon,
  CodeIcon,
  CopyIcon,
  ItalicIcon,
  LinkIcon,
  QuoteIcon,
} from "lucide-react";
import { useRef } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  SelectionToolbar,
  SelectionToolbarItem,
  SelectionToolbarSeparator,
} from "~/ui/selection-toolbar";

function TextSelectionDemo() {
  const containerRef = useRef<HTMLDivElement>(null);

  function wrapSelection(tagName: string) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!range.toString()) return;
    const el = document.createElement(tagName);
    try {
      range.surroundContents(el);
      sel.removeAllRanges();
      const r = document.createRange();
      r.selectNodeContents(el);
      sel.addRange(r);
    } catch {
      el.textContent = range.toString();
      range.deleteContents();
      range.insertNode(el);
    }
  }

  function onCopy(text: string) {
    navigator.clipboard.writeText(text);
    window.getSelection()?.removeAllRanges();
  }

  return (
    <div className="w-full">
      <div
        className="max-w-full rounded-lg border bg-card p-4 text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        contentEditable
        ref={containerRef}
        suppressContentEditableWarning
      >
        <p className="text-muted-foreground text-sm leading-relaxed">
          Select any text in this area to see the floating toolbar. Try
          selecting a word or phrase to apply bold, italic, or copy it. The
          toolbar automatically positions above the selection.
        </p>
      </div>
      <SelectionToolbar container={containerRef}>
        <SelectionToolbarItem onSelect={() => wrapSelection("strong")}>
          <BoldIcon />
        </SelectionToolbarItem>
        <SelectionToolbarItem onSelect={() => wrapSelection("em")}>
          <ItalicIcon />
        </SelectionToolbarItem>
        <SelectionToolbarItem onSelect={() => wrapSelection("u")}>
          <LinkIcon />
        </SelectionToolbarItem>
        <SelectionToolbarSeparator />
        <SelectionToolbarItem onSelect={(text) => onCopy(text)}>
          <CopyIcon />
        </SelectionToolbarItem>
      </SelectionToolbar>
    </div>
  );
}

function CodeSelectionDemo() {
  const containerRef = useRef<HTMLDivElement>(null);

  function wrapSelection(tagName: string) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!range.toString()) return;
    const el = document.createElement(tagName);
    try {
      range.surroundContents(el);
      sel.removeAllRanges();
      const r = document.createRange();
      r.selectNodeContents(el);
      sel.addRange(r);
    } catch {
      el.textContent = range.toString();
      range.deleteContents();
      range.insertNode(el);
    }
  }

  function onCopy(text: string) {
    navigator.clipboard.writeText(text);
    window.getSelection()?.removeAllRanges();
  }

  return (
    <div className="w-full">
      <div
        className="max-w-full rounded-lg border bg-card p-4 font-mono text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        contentEditable
        ref={containerRef}
        suppressContentEditableWarning
      >
        <p className="text-muted-foreground text-sm leading-relaxed">
          Select text here to see a code-focused action set. Wrap selections as
          inline code, block quotes, or copy to clipboard.
        </p>
      </div>
      <SelectionToolbar container={containerRef}>
        <SelectionToolbarItem onSelect={() => wrapSelection("code")}>
          <CodeIcon />
        </SelectionToolbarItem>
        <SelectionToolbarItem onSelect={() => wrapSelection("blockquote")}>
          <QuoteIcon />
        </SelectionToolbarItem>
        <SelectionToolbarSeparator />
        <SelectionToolbarItem onSelect={(text) => onCopy(text)}>
          <CopyIcon />
        </SelectionToolbarItem>
      </SelectionToolbar>
    </div>
  );
}

export function SelectionToolbarSection() {
  return (
    <>
      <Variant title="Text formatting on selection">
        <TextSelectionDemo />
      </Variant>
      <Variant title="Code block actions">
        <CodeSelectionDemo />
      </Variant>
    </>
  );
}
