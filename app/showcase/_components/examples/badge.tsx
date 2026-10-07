import { CheckIcon, MailIcon, TrashIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Badge } from "~/ui/badge";

export function BadgeSection() {
  return (
    <>
      <Variant title="Variants">
        <div className="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="error">Error</Badge>
        </div>
      </Variant>
      <Variant title="Sizes">
        <div className="flex flex-wrap items-center gap-2">
          <Badge size="sm">Small</Badge>
          <Badge>Default</Badge>
          <Badge size="lg">Large</Badge>
        </div>
      </Variant>
      <Variant title="With Icon">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">
            <CheckIcon aria-hidden="true" />
            Verified
          </Badge>
          <Badge variant="success">
            <CheckIcon aria-hidden="true" />
            Active
          </Badge>
          <Badge variant="info">
            <MailIcon aria-hidden="true" />
            Email
          </Badge>
          <Badge variant="destructive">
            <TrashIcon aria-hidden="true" />
            Delete
          </Badge>
        </div>
      </Variant>
      <Variant title="Rounded (Count)">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full">7</Badge>
          <Badge className="rounded-full" variant="secondary">
            12
          </Badge>
          <Badge className="rounded-full" variant="destructive">
            99+
          </Badge>
          <Badge className="rounded-full" variant="outline">
            3
          </Badge>
        </div>
      </Variant>
      <Variant title="Count Variants">
        <div className="flex items-center gap-3">
          <Badge size="count" variant="count-ghost">
            42
          </Badge>
          <Badge size="count" variant="count-muted">
            42
          </Badge>
          <Badge size="count" variant="count-outline">
            42
          </Badge>
          <Badge size="count" variant="count-solid">
            42
          </Badge>
        </div>
      </Variant>
      <Variant title="Count in Context">
        <div className="flex w-48 flex-col divide-y rounded-md border">
          {[
            { count: 12, label: "Inbox" },
            { count: 3, label: "Drafts" },
            { count: 0, label: "Sent" },
            { count: 99, label: "Archived" },
          ].map(({ label, count }) => (
            <div
              className="flex items-center justify-between px-3 py-2 text-sm"
              key={label}
            >
              <span>{label}</span>
              {count > 0 && (
                <Badge size="count" variant="count-solid">
                  {count}
                </Badge>
              )}
            </div>
          ))}
        </div>
      </Variant>
    </>
  );
}
