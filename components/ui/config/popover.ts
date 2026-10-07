import { cn } from "~/lib/cn";

export const popoverPositioner =
  "transition-[top,left,right,bottom,transform] data-instant:transition-none";

export const popoverAnimationStates =
  "data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-instant:duration-0";

export const popoverAnimation = `transition-[scale,opacity] ${popoverAnimationStates}`;

export const popoverPopup = cn(
  "surface-glow",
  "relative flex not-[class*='w-']:min-w-32 origin-(--transform-origin) rounded-lg border bg-popover shadow-lg outline-hidden",
  "not-dark:bg-clip-padding before:pointer-events-none before:absolute before:inset-0 before:rounded-inset-lg"
);
