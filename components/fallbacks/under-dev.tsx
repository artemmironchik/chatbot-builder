import { ConstructionIcon } from "lucide-react";
import Link from "next/link";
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

import { ROUTES } from "~/constants/routes";

interface UnderDevStateProps {
  className?: string;
  description?: string;
  icon?: ReactNode;
  pageName?: string;
  title?: string;
}

export function UnderDevState({
  title = "Under Development",
  description = "Please check back later for updates.",
  pageName,
  icon = <ConstructionIcon />,
  className = "col-span-full h-96",
}: UnderDevStateProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>
          {pageName
            ? `${pageName} page is currently under construction. ${description}`
            : description}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<Link href={ROUTES.HOME} />}>Go to Homepage</Button>
      </EmptyContent>
    </Empty>
  );
}
