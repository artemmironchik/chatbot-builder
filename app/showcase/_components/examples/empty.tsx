import { InboxIcon } from "lucide-react";

import { Button } from "~/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "~/ui/empty";

export function EmptySection() {
  return (
    <>
      <Empty>
        <EmptyTitle>No team members</EmptyTitle>
        <EmptyDescription>
          Create your first team member to get started.
        </EmptyDescription>
      </Empty>
      <Empty>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>Empty inbox</EmptyTitle>
        <EmptyDescription>No messages yet.</EmptyDescription>
        <EmptyContent>
          <Button size="sm">Compose</Button>
        </EmptyContent>
      </Empty>
    </>
  );
}
