"use client";

import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

import { authenticate } from "~/app/auth/actions";

import { Button } from "~/ui/button";
import { Input } from "~/ui/input";
import { Label } from "~/ui/label";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const isSignUp = mode === "sign-up";
  const [{ error, message }, formAction, pending] = useActionState(
    authenticate.bind(null, mode),
    { error: "", message: "" },
    isSignUp ? "/sign-up" : "/sign-in"
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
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
        <p aria-live="polite" className="text-destructive text-sm" role="alert">
          {error}
        </p>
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
      <p className="text-center text-muted-foreground text-sm">
        {isSignUp ? "Already have an account? " : "New to Answerly? "}
        <Link
          className="font-medium text-foreground underline-offset-4 hover:underline"
          href={isSignUp ? "/sign-in" : "/sign-up"}
        >
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
