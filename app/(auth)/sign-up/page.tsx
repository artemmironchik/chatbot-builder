import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthForm } from "~/components/auth/auth-form";
import { GuestOnly } from "~/components/auth/guest-only";

import { Card } from "~/ui/card";

import { isSupabaseConfigured } from "~/lib/supabase/config";

export const metadata: Metadata = { title: "Create an account | Askumo" };

export default function SignUpPage() {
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
                Start free
              </p>
              <h1 className="font-heading font-semibold text-3xl tracking-tight">
                Create your Askumo account
              </h1>
              <p className="text-muted-foreground text-sm leading-6">
                Build your first support chatbot. No card required.
              </p>
            </div>
            {configured ? (
              <AuthForm mode="sign-up" />
            ) : (
              <p className="rounded-xl border bg-muted/50 p-4 text-muted-foreground text-sm leading-6">
                Add your Supabase project URL and publishable key to the
                environment before creating an account.
              </p>
            )}
          </Card>
        </main>
      </GuestOnly>
    </Suspense>
  );
}
