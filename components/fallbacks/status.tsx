import { AlertCircleIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/ui/empty";

interface StatusStateProps {
  action?: ReactNode;
  className?: string;
  description: string;
  icon?: ReactNode;
  message?: string;
  title: string;
}

export function StatusState({
  title,
  description,
  message,
  icon = <AlertCircleIcon />,
  action,
  className = "col-span-full h-96",
}: StatusStateProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{message || description}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}
