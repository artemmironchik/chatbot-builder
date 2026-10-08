import { AuthForm } from "~/components/auth/auth-form";

export async function AuthEntry({
  mode,
  searchParams,
}: {
  mode: "sign-in" | "sign-up";
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const plan =
    params.plan === "starter" || params.plan === "pro"
      ? params.plan
      : undefined;

  return <AuthForm mode={mode} plan={plan} />;
}
