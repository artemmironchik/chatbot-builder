import { LoaderCircleIcon } from "lucide-react";

import { cn } from "~/lib/cn";

export function UploadProgress({
  label,
  name,
  compact = false,
}: {
  label: string;
  name?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        // Layout & Size
        "flex flex-col gap-3",
        // Responsive layout
        !compact && "rounded-xl border border-primary/20 bg-primary/5 p-4"
      )}
      role="status"
    >
      {name ? <p className="truncate font-medium text-sm">{name}</p> : null}
      <div className="flex items-center gap-2 text-primary">
        <LoaderCircleIcon
          aria-hidden="true"
          className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
        />
        <span className={compact ? "text-xs" : "font-medium text-sm"}>
          {label}
        </span>
      </div>
      {compact ? null : (
        <div
          aria-hidden="true"
          className="h-1.5 overflow-hidden rounded-full bg-primary/10"
        >
          <div className="h-full w-1/3 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
        </div>
      )}
    </div>
  );
}
