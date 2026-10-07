import { cva, type VariantProps } from "class-variance-authority";

import { badgeVariants } from "~/ui/badge";

import { cn } from "~/lib/cn";

/**
 * Inline-text styling for mention spans (Pattern 1 — Discord/Slack/GitHub).
 * Reuses the coss-ui `badgeVariants` color palette, then strips the chip
 * layout (inline-flex / height / min-width / chip padding) so the span
 * participates in the text flow and native `::selection` paints it at
 * line-height exactly like surrounding text.
 */
const mentionTagSizeVariants = cva(
  cn(
    // Layout override — inline text, not a flex chip. sm: breakpoint needs
    // explicit `sm:h-auto sm:min-w-0` to beat badge's `sm:h-*` / `sm:min-w-*`.
    "inline h-auto min-w-0 px-1 py-0 sm:h-auto sm:min-w-0",
    // Wrap-safe background on line break.
    "[-webkit-box-decoration-break:clone] [box-decoration-break:clone]"
  ),
  {
    defaultVariants: { size: "default" },
    variants: {
      size: {
        default: "text-sm sm:text-xs",
        lg: "text-base sm:text-sm",
        sm: "text-xs sm:text-2xs",
      },
    },
  }
);

type BadgeVariants = VariantProps<typeof badgeVariants>;

export type MentionTagVariants = Omit<BadgeVariants, "size"> & {
  size?: Exclude<BadgeVariants["size"], "count">;
};

export function mentionTagVariants(opts?: MentionTagVariants): string {
  return cn(
    badgeVariants({ variant: opts?.variant }),
    mentionTagSizeVariants({ size: opts?.size })
  );
}
