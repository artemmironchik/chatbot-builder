import Link from "next/link";

import { Button } from "~/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "~/ui/empty";

import { ROUTES } from "~/constants/routes";

export default function NotFound() {
  return (
    <main className="container flex flex-1 items-center py-16">
      <Empty>
        <EmptyHeader>
          <p className="font-heading font-semibold text-7xl text-primary tracking-tight">
            404
          </p>
          <EmptyTitle>Page not found</EmptyTitle>
          <EmptyDescription>
            The page you are looking for does not exist or may have been moved.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-row flex-wrap justify-center gap-3">
          <Button render={<Link href={ROUTES.HOME} />}>Go home</Button>
          <Button render={<Link href={ROUTES.SHOWCASE} />} variant="outline">
            Open showcase
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  );
}
