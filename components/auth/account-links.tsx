"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";

import { useSignedIn } from "~/components/providers/auth-provider";

import { Button } from "~/ui/button";

import { ROUTES } from "~/constants/routes";

export function AccountButton({
  children = "Start for free",
  ...props
}: Pick<
  ComponentProps<typeof Button>,
  "className" | "size" | "variant" | "children"
>) {
  const signedIn = useSignedIn();

  return (
    <Button
      {...props}
      disabled={signedIn === null}
      render={<Link href={signedIn ? ROUTES.DASHBOARD : "/sign-up"} />}
    >
      {signedIn === null ? "Loading…" : signedIn ? "Go to dashboard" : children}
      <ArrowRightIcon />
    </Button>
  );
}

export function SignInLink() {
  const signedIn = useSignedIn();
  if (signedIn !== false) return null;
  return (
    <Button render={<Link href={ROUTES.SIGN_IN} />} size="sm" variant="ghost">
      Sign in
    </Button>
  );
}

export function FooterAccountLinks() {
  const signedIn = useSignedIn();
  if (signedIn === null)
    return <span className="text-muted-foreground">Loading…</span>;
  if (signedIn)
    return (
      <Link
        className="text-muted-foreground hover:text-foreground"
        href={ROUTES.DASHBOARD}
      >
        Go to dashboard
      </Link>
    );
  return (
    <>
      <Link
        className="text-muted-foreground hover:text-foreground"
        href="/sign-up"
      >
        Create an account
      </Link>
      <Link
        className="text-muted-foreground hover:text-foreground"
        href={ROUTES.SIGN_IN}
      >
        Sign in
      </Link>
    </>
  );
}
