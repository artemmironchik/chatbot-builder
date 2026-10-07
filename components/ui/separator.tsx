import { Separator as _SeparatorPrimitive } from "@base-ui/react/separator";
import type { ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Separator({
  className,
  orientation = "horizontal",
  ...props
}: _SeparatorPrimitive.Props): ReactElement {
  return (
    <_SeparatorPrimitive
      className={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:not-[[class^='h-']]:not-[[class*='_h-']]:self-stretch",
        className
      )}
      data-slot="separator"
      orientation={orientation}
      {...props}
    />
  );
}
export const SeparatorPrimitive = _SeparatorPrimitive;
