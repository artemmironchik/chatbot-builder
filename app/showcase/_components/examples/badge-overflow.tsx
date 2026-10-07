"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Badge } from "~/ui/badge";
import { BadgeOverflow } from "~/ui/badge-overflow";

const tags = [
  "React",
  "TypeScript",
  "Next.js",
  "Tailwind CSS",
  "Shadcn UI",
  "Radix UI",
  "Zustand",
  "React Query",
  "Prisma",
  "PostgreSQL",
  "Docker",
  "Kubernetes",
  "AWS",
  "Vercel",
  "GitHub Actions",
];

export function BadgeOverflowSection() {
  return (
    <>
      <Variant title="Default (single line)">
        <div className="w-64 rounded-md border p-3">
          <BadgeOverflow
            items={tags}
            renderBadge={(_, label) => (
              <Badge variant="secondary">{label}</Badge>
            )}
          />
        </div>
      </Variant>
      <Variant title="Custom overflow label">
        <div className="w-64 rounded-md border p-3">
          <BadgeOverflow
            items={tags}
            renderBadge={(_, label) => <Badge variant="default">{label}</Badge>}
            renderOverflow={(count) => (
              <Badge className="bg-muted" variant="secondary">
                +{count} more
              </Badge>
            )}
          />
        </div>
      </Variant>
      <Variant title="Two lines">
        <div className="w-64 rounded-md border p-3">
          <BadgeOverflow
            items={tags}
            lineCount={2}
            renderBadge={(_, label) => <Badge variant="outline">{label}</Badge>}
          />
        </div>
      </Variant>
    </>
  );
}
