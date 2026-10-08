import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthForm } from "~/components/auth/auth-form";
import { GuestOnly } from "~/components/auth/guest-only";

import { Card } from "~/ui/card";

import { isSupabaseConfigured } from "~/lib/supabase/config";

export const metadata: Metadata = { title: "Sign in | Askumo" };

export default function SignInPage() {
  const configured = isSupabaseConfigured();

  return (
    <Suspense
      fallback={
        <main
          className="container flex flex-1 items-center justify-center py-12"
          role="status"
        >
          Loading account…
        </main>
      }
    >
      <GuestOnly>
        <main className="container flex flex-1 items-center justify-center py-12 sm:py-20">
          <Card className="w-full max-w-md gap-6 p-6 sm:p-8">
            <div className="flex flex-col gap-2">
              <p className="font-medium text-primary text-xs uppercase tracking-wide">
                Welcome back
              </p>
              <h1 className="font-heading font-semibold text-3xl tracking-tight">
                Sign in to Askumo
              </h1>
              <p className="text-muted-foreground text-sm leading-6">
                Manage your chatbot, knowledge, and website installation.
              </p>
            </div>
            {configured ? (
              <AuthForm mode="sign-in" />
            ) : (
              <p className="rounded-xl border bg-muted/50 p-4 text-muted-foreground text-sm leading-6">
                Add your Supabase project URL and publishable key to the
                environment before signing in.
              </p>
            )}
          </Card>
        </main>
      </GuestOnly>
    </Suspense>
  );
}
