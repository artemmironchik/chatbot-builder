import { MapPinOffIcon } from "lucide-react";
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

interface NotFoundStateProps {
  className?: string;
  description?: string;
  icon?: ReactNode;
  title?: string;
}

export default function NotFound() {
  return <NotFoundState />;
}

export function NotFoundState({
  title = "Oops, page not found!",
  description = "The page you're looking for doesn't seem to exist.",
  icon = <MapPinOffIcon />,
  className = "col-span-full h-96",
}: NotFoundStateProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<Link href={ROUTES.HOME} />}>Go to Homepage</Button>
      </EmptyContent>
    </Empty>
  );
}
