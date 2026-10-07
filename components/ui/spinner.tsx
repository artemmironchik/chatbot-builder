import { Loader2Icon } from "lucide-react";
import type { ComponentProps, ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Spinner({
  className,
  ...props
}: ComponentProps<typeof Loader2Icon>): ReactElement {
  return (
    <Loader2Icon
      aria-label="Loading"
      className={cn("animate-spin motion-reduce:animate-none", className)}
      role="status"
      {...props}
    />
  );
}
