"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Faceted,
  FacetedBadgeList,
  FacetedContent,
  FacetedEmpty,
  FacetedGroup,
  FacetedInput,
  FacetedItem,
  FacetedList,
  FacetedTrigger,
} from "~/ui/faceted";

const STATUS_OPTIONS = [
  { label: "Backlog", value: "backlog" },
  { label: "Todo", value: "todo" },
  { label: "In Progress", value: "in-progress" },
  { label: "Done", value: "done" },
  { label: "Cancelled", value: "cancelled" },
];

const PRIORITY_OPTIONS = [
  { label: "No priority", value: "no-priority" },
  { label: "Urgent", value: "urgent" },
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

function DefaultFaceted() {
  return (
    <div className="flex flex-wrap gap-4">
      <Faceted multiple onValueChange={() => {}}>
        <FacetedTrigger
          render={(props) => (
            <Button variant="outline" {...props}>
              <FacetedBadgeList options={STATUS_OPTIONS} placeholder="Status" />
            </Button>
          )}
        />
        <FacetedContent items={STATUS_OPTIONS.map((o) => o.value)}>
          <FacetedInput placeholder="Search status..." />
          <FacetedList>
            <FacetedEmpty>No status found.</FacetedEmpty>
            <FacetedGroup>
              {STATUS_OPTIONS.map((option) => (
                <FacetedItem key={option.value} value={option.value}>
                  {option.label}
                </FacetedItem>
              ))}
            </FacetedGroup>
          </FacetedList>
        </FacetedContent>
      </Faceted>

      <Faceted onValueChange={() => {}}>
        <FacetedTrigger
          render={(props) => (
            <Button variant="outline" {...props}>
              <FacetedBadgeList
                options={PRIORITY_OPTIONS}
                placeholder="Priority"
              />
            </Button>
          )}
        />
        <FacetedContent items={PRIORITY_OPTIONS.map((o) => o.value)}>
          <FacetedInput placeholder="Search priority..." />
          <FacetedList>
            <FacetedEmpty>No priority found.</FacetedEmpty>
            <FacetedGroup>
              {PRIORITY_OPTIONS.map((option) => (
                <FacetedItem key={option.value} value={option.value}>
                  {option.label}
                </FacetedItem>
              ))}
            </FacetedGroup>
          </FacetedList>
        </FacetedContent>
      </Faceted>
    </div>
  );
}

function ControlledFaceted() {
  const [status, setStatus] = useState<string[]>([]);
  const [priority, setPriority] = useState<string | undefined>(undefined);

  const onClear = () => {
    setStatus([]);
    setPriority(undefined);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <Faceted
          multiple
          onValueChange={(v) => setStatus(v ?? [])}
          value={status}
        >
          <FacetedTrigger
            render={(props) => (
              <Button variant="outline" {...props}>
                <FacetedBadgeList
                  options={STATUS_OPTIONS}
                  placeholder="Status"
                />
              </Button>
            )}
          />
          <FacetedContent items={STATUS_OPTIONS.map((o) => o.value)}>
            <FacetedInput placeholder="Search status..." />
            <FacetedList>
              <FacetedEmpty>No status found.</FacetedEmpty>
              <FacetedGroup>
                {STATUS_OPTIONS.map((option) => (
                  <FacetedItem key={option.value} value={option.value}>
                    {option.label}
                  </FacetedItem>
                ))}
              </FacetedGroup>
            </FacetedList>
          </FacetedContent>
        </Faceted>

        <Faceted onValueChange={setPriority} value={priority}>
          <FacetedTrigger
            render={(props) => (
              <Button variant="outline" {...props}>
                <FacetedBadgeList
                  options={PRIORITY_OPTIONS}
                  placeholder="Priority"
                />
              </Button>
            )}
          />
          <FacetedContent items={PRIORITY_OPTIONS.map((o) => o.value)}>
            <FacetedInput placeholder="Search priority..." />
            <FacetedList>
              <FacetedEmpty>No priority found.</FacetedEmpty>
              <FacetedGroup>
                {PRIORITY_OPTIONS.map((option) => (
                  <FacetedItem key={option.value} value={option.value}>
                    {option.label}
                  </FacetedItem>
                ))}
              </FacetedGroup>
            </FacetedList>
          </FacetedContent>
        </Faceted>

        {(status.length > 0 || priority) && (
          <Button onClick={onClear} size="sm" variant="ghost">
            Reset
          </Button>
        )}
      </div>
      <p className="text-muted-foreground text-xs">
        Status: {status.length > 0 ? status.join(", ") : "none"}
        {" · "}
        Priority: {priority ?? "none"}
      </p>
    </div>
  );
}

export function FacetedSection() {
  return (
    <>
      <Variant title="Default">
        <DefaultFaceted />
      </Variant>
      <Variant title="Controlled">
        <ControlledFaceted />
      </Variant>
    </>
  );
}
