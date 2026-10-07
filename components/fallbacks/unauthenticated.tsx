"use client";

import { LockIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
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

interface UnauthenticatedStateProps {
  className?: string;
  description?: string;
  icon?: ReactNode;
  title?: string;
}

// Reject any `callbackUrl` that isn't a same-origin path. Prevents the sign-in
// flow from being weaponized as an open redirect (`?callbackUrl=https://evil.example`).
function getSafeCallbackTarget(value: string | null): string | null {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  if (typeof window === "undefined") return null;
  try {
    const parsed = new URL(value, window.location.href);
    if (parsed.origin !== window.location.origin) return null;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

export function UnauthenticatedState({
  title = "Sign in required",
  description = "Create an account to access this feature",
  icon = <LockIcon />,
  className = "col-span-full h-96",
}: UnauthenticatedStateProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isUnauthenticated = pathname === ROUTES.UNAUTHENTICATED;
  const callbackTarget = isUnauthenticated
    ? getSafeCallbackTarget(searchParams.get("callbackUrl"))
    : pathname;

  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          render={
            <Link
              href={{
                pathname: ROUTES.SIGN_IN,
                ...(callbackTarget && {
                  query: { callbackUrl: callbackTarget },
                }),
              }}
            />
          }
        >
          Sign in
        </Button>
      </EmptyContent>
    </Empty>
  );
}
