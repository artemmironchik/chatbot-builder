"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { billingReturn } from "~/lib/billing/auth-return";
import { createClient } from "~/lib/supabase/server";

import { getUrl } from "~/constants/routes";

import { tryCatch } from "~/utils/try-catch";

export type AuthFormState = { error: string; message: string };

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
});

async function authenticate(
  mode: "sign-in" | "sign-up",
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  if (mode !== "sign-in" && mode !== "sign-up") {
    return {
      error: "Please choose sign in or create an account.",
      message: "",
    };
  }

  const destination = billingReturn(formData.get("plan"));

  const credentials = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!credentials.success) {
    return {
      error: "Enter a valid email and a password with at least 8 characters.",
      message: "",
    };
  }

  const { data: result, error } = await tryCatch(
    (async () => {
      const supabase = await createClient();
      return mode === "sign-up"
        ? supabase.auth.signUp({
            ...credentials.data,
            options: {
              emailRedirectTo: getUrl(
                `/auth/callback?next=${encodeURIComponent(destination)}`
              ),
            },
          })
        : supabase.auth.signInWithPassword(credentials.data);
    })()
  );

  if (error) {
    return {
      error: "We could not sign you in. Please try again.",
      message: "",
    };
  }

  if (result.error) {
    return { error: result.error.message, message: "" };
  }

  if (!result.data.session) {
    return {
      error: "",
      message: "Check your email for a confirmation link to finish signing up.",
    };
  }

  redirect(destination);
}

export async function signIn(previousState: AuthFormState, formData: FormData) {
  return await authenticate("sign-in", previousState, formData);
}

export async function signUp(previousState: AuthFormState, formData: FormData) {
  return await authenticate("sign-up", previousState, formData);
}
