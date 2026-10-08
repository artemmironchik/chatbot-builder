"use client";

import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect } from "react";

import { signIn, signUp } from "~/app/auth/actions";

import { Button } from "~/ui/button";
import { Input } from "~/ui/input";
import { Label } from "~/ui/label";
import { toast } from "~/ui/toast-helpers";

export function AuthForm({
  mode,
  plan,
}: {
  mode: "sign-in" | "sign-up";
  plan?: "starter" | "pro";
}) {
  const isSignUp = mode === "sign-up";
  const [state, formAction, pending] = useActionState(
    isSignUp ? signUp : signIn,
    { error: "", message: "" },
    isSignUp ? "/sign-up" : "/sign-in"
  );

  const { error, message } = state;

  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input
        name="plan"
        type="hidden"
        value={plan === "starter" || plan === "pro" ? plan : ""}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Work email</Label>
        <Input
          autoComplete="email"
          id="email"
          name="email"
          placeholder="you@company.com"
          required
          type="email"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          autoComplete={isSignUp ? "new-password" : "current-password"}
          id="password"
          minLength={8}
          name="password"
          placeholder="At least 8 characters"
          required
          type="password"
        />
      </div>
      {error ? (
        <noscript>
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        </noscript>
      ) : null}
      {message ? (
        <p aria-live="polite" className="text-sm text-success-foreground">
          {message}
        </p>
      ) : null}
      <Button className="w-full" disabled={pending} size="lg" type="submit">
        {pending ? <LoaderCircleIcon className="animate-spin" /> : null}
        {isSignUp ? "Create your account" : "Sign in"}
        {pending ? null : <ArrowRightIcon />}
      </Button>
      <p className="text-center text-muted-foreground text-xs leading-5">
        Read our{" "}
        <Link
          className="text-foreground underline underline-offset-4"
          href="/terms-of-service"
        >
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link
          className="text-foreground underline underline-offset-4"
          href="/privacy-policy"
        >
          Privacy Policy
        </Link>
        .
      </p>
      <p className="text-center text-muted-foreground text-sm">
        {isSignUp ? "Already have an account? " : "New to Askumo? "}
        <Link
          className="font-medium text-foreground underline-offset-4 hover:underline"
          href={`${isSignUp ? "/sign-in" : "/sign-up"}${plan === "starter" || plan === "pro" ? `?plan=${plan}` : ""}`}
        >
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
