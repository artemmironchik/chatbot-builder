"use client";

import { ShieldXIcon } from "lucide-react";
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

interface UnauthorizedStateProps {
  className?: string;
  description?: string;
  icon?: ReactNode;
  title?: string;
}

export function UnauthorizedState({
  title = "Access Denied",
  description = "You don't have permission to access this page",
  icon = <ShieldXIcon />,
  className = "col-span-full h-96",
}: UnauthorizedStateProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<Link href={ROUTES.HOME} />} variant="outline">
          Home
        </Button>
      </EmptyContent>
    </Empty>
  );
}
