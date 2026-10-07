import { FolderOpenIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "~/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/ui/empty";

interface EmptyStateProps {
  action?: ReactNode;
  className?: string;
  description?: string;
  icon?: ReactNode;
  title?: string;
}

export function EmptyState({
  title = "Nothing here yet",
  description = "Get started by creating something",
  icon = <FolderOpenIcon />,
  action,
  className = "col-span-full h-96",
}: EmptyStateProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}

interface SearchEmptyStateProps {
  className?: string;
  createLabel?: string;
  description?: string;
  entityName: string;
  hasSearchQuery: boolean;
  icon?: ReactNode;
  onClearSearch: () => void;
  onCreateClick?: () => void;
}

export function SearchEmptyState({
  entityName,
  hasSearchQuery,
  onClearSearch,
  onCreateClick,
  createLabel = `Create ${entityName}`,
  description,
  icon = <FolderOpenIcon />,
  className = "col-span-full h-96",
}: SearchEmptyStateProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>
          {hasSearchQuery ? `No ${entityName} found` : `No ${entityName} yet`}
        </EmptyTitle>
        <EmptyDescription>
          {hasSearchQuery
            ? "Try adjusting your search"
            : (description ??
              `Create ${entityName.endsWith("s") ? entityName.slice(0, -1) : entityName} to get started`)}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {hasSearchQuery ? (
          <Button onClick={onClearSearch} variant="outline">
            Clear search
          </Button>
        ) : onCreateClick ? (
          <Button onClick={onCreateClick}>{createLabel}</Button>
        ) : null}
      </EmptyContent>
    </Empty>
  );
}
