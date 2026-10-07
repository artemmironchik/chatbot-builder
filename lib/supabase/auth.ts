import { redirect } from "next/navigation";

import { createClient } from "~/lib/supabase/server";

function formatNameFromEmail(email: string) {
  const localPart = email.split("@")[0] ?? "";
  const name = localPart
    .split(/[._+-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return name || "Workspace user";
}

export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect("/sign-in");
  }

  const claims = data.claims;
  const email = typeof claims.email === "string" ? claims.email : "";
  const metadata =
    typeof claims.user_metadata === "object" && claims.user_metadata !== null
      ? (claims.user_metadata as Record<string, unknown>)
      : {};
  const nameClaim = [claims.name, metadata.full_name, metadata.name].find(
    (value): value is string =>
      typeof value === "string" && value.trim().length > 0,
  );

  return {
    email,
    id: claims.sub,
    name: nameClaim?.trim() ?? formatNameFromEmail(email),
    supabase,
  };
}
