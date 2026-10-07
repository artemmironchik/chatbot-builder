// Intentional barrel — exempt from the no-reexport rule in CLAUDE.md.
// Mention is a compound component family (Root + Label + Input + Portal +
// Content + Arrow + Item) consumed as a unit; the parent and children share
// store/context wiring split across sibling modules. Direct-import
// boilerplate would dominate every consumer file.

export type {
  MentionApi,
  MentionArrowProps,
  MentionContentProps,
  MentionInputProps,
  MentionItemProps,
  MentionLabelProps,
  MentionPortalProps,
  MentionProps,
  MentionTagVariants,
} from "./mention";
export {
  Mention,
  MentionArrow,
  MentionContent,
  MentionInput,
  MentionItem,
  MentionLabel,
  MentionPortal,
  mentionTagVariants,
} from "./mention";
