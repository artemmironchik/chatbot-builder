import { Variant } from "~/app/showcase/_components/section";

import { Skeleton } from "~/ui/skeleton";

export function SkeletonSection() {
  return (
    <>
      <Variant title="Shimmer (default)">
        <div className="flex items-center gap-4">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-50" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
      </Variant>
      <Variant title="Pulse (data-skeleton=pulse)">
        <div className="flex items-center gap-4" data-skeleton="pulse">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-50" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
      </Variant>
    </>
  );
}
