import { Skeleton } from "~/ui/skeleton";

import { cn } from "~/lib/cn";

const ROWS: { depth: 2 | 3; width: string }[] = [
  { depth: 2, width: "70%" },
  { depth: 3, width: "40%" },
  { depth: 3, width: "55%" },
  { depth: 3, width: "35%" },
  { depth: 3, width: "45%" },
  { depth: 3, width: "50%" },
  { depth: 3, width: "45%" },
  { depth: 3, width: "55%" },
  { depth: 3, width: "35%" },
  { depth: 3, width: "30%" },
  { depth: 3, width: "55%" },
  { depth: 2, width: "60%" },
  { depth: 3, width: "35%" },
  { depth: 3, width: "35%" },
  { depth: 3, width: "45%" },
  { depth: 3, width: "40%" },
  { depth: 3, width: "25%" },
  { depth: 3, width: "35%" },
  { depth: 2, width: "45%" },
  { depth: 3, width: "55%" },
  { depth: 3, width: "55%" },
  { depth: 3, width: "45%" },
];

const CONTENT_GROUPS: { label: string; sections: string[] }[] = [
  {
    label: "60%",
    sections: ["50%", "65%", "40%", "55%", "60%", "45%", "50%", "40%"],
  },
  {
    label: "45%",
    sections: ["55%", "40%", "50%", "60%"],
  },
];

export default function ShowcaseLoading() {
  return (
    <div className="container flex">
      <aside className="sticky top-0 hidden h-svh w-56 shrink-0 flex-col gap-3 overflow-hidden py-4 lg:flex">
        <Skeleton className="mr-2 h-8 rounded-lg" />
        <div className="flex flex-col">
          {ROWS.map((row, i) => (
            <div
              className={cn("py-1.5", row.depth === 2 ? "ps-5" : "ps-8")}
              key={i}
            >
              <Skeleton className="h-5" style={{ width: row.width }} />
            </div>
          ))}
        </div>
      </aside>
      <div className="min-w-0 flex-1 border-border border-x">
        {CONTENT_GROUPS.map((group, gi) => (
          <section key={gi}>
            <div className="border-border border-b px-6 pt-6 pb-3">
              <Skeleton className="h-7" style={{ width: group.label }} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2">
              {group.sections.map((width, si) => (
                <div
                  className="flex flex-col gap-3 border-border border-b p-6"
                  key={si}
                >
                  <Skeleton className="h-4" style={{ width }} />
                  <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-9 w-20 rounded-md" />
                    <Skeleton className="h-9 w-24 rounded-md" />
                    <Skeleton className="h-9 w-16 rounded-md" />
                  </div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-10 w-full rounded-md" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
