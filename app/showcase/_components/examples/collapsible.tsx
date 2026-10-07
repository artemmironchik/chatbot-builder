"use client";

import { Button } from "~/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/ui/collapsible";

export function CollapsibleSection() {
  return (
    <Collapsible>
      <CollapsibleTrigger render={<Button size="sm" variant="ghost" />}>
        Toggle content
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 rounded-md border p-3 text-muted-foreground text-sm">
          This content can be toggled open and closed.
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
