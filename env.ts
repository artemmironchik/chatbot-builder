import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    NEXT_PUBLIC_BASE_URL: z.url(),
    NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
    NEXT_PUBLIC_ENV: z.enum(["PROD", "DEV", "LOCAL"]).default("LOCAL"),
    NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY: z.string().min(1).optional(),
  },
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    CRON_SECRET: process.env.CRON_SECRET,
    DEMO_BOT_ID: process.env.DEMO_BOT_ID,
    DEMO_VIDEO_URL: process.env.DEMO_VIDEO_URL,
    GOOGLE_GENERATIVE_AI_API_KEY: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    GOOGLE_DRIVE_CLIENT_ID: process.env.GOOGLE_DRIVE_CLIENT_ID,
    GOOGLE_DRIVE_CLIENT_SECRET: process.env.GOOGLE_DRIVE_CLIENT_SECRET,
    GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY:
      process.env.GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY,
    GOOGLE_DRIVE_PICKER_APP_ID: process.env.GOOGLE_DRIVE_PICKER_APP_ID,
    IS_SCAN_MODE: process.env.IS_SCAN_MODE,
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV,
    NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY:
      process.env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY,
    NODE_ENV: process.env.NODE_ENV,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    STRIPE_PRICE_ID: process.env.STRIPE_PRICE_ID,
  },
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   */
  server: {
    CRON_SECRET: z.string().min(32).optional(),
    DEMO_BOT_ID: z.uuid().optional(),
    DEMO_VIDEO_URL: z
      .string()
      .refine(
        (value) =>
          value.startsWith("https://") ||
          (value.startsWith("/") && !value.startsWith("//"))
      )
      .optional(),
    GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1).optional(),
    GOOGLE_DRIVE_CLIENT_ID: z.string().min(1).optional(),
    GOOGLE_DRIVE_CLIENT_SECRET: z.string().min(1).optional(),
    GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY: z.string().min(1).optional(),
    GOOGLE_DRIVE_PICKER_APP_ID: z.string().min(1).optional(),
    IS_SCAN_MODE: z.enum(["true", "false"]).default("false"),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    STRIPE_SECRET_KEY: z.string().startsWith("sk_test_").optional(),
    STRIPE_WEBHOOK_SECRET: z.string().startsWith("whsec_").optional(),
    SUPABASE_SECRET_KEY: z.string().min(1).optional(),
    STRIPE_PRICE_ID: z.string().startsWith("price_").optional(),
  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
   * useful for Docker builds. Refuses to skip in production runtime — set `NODE_ENV` to anything
   * other than `production` (or unset `SKIP_ENV_VALIDATION`) for that environment.
   */
  skipValidation: (() => {
    const skip = !!process.env.SKIP_ENV_VALIDATION;
    if (skip && process.env.NODE_ENV === "production") {
      throw new Error(
        "SKIP_ENV_VALIDATION must not be set in production. Unset it or fix the failing env var."
      );
    }
    return skip;
  })(),
});
