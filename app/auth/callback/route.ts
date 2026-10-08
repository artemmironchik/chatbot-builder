import { type NextRequest, NextResponse } from "next/server";

import { createClient } from "~/lib/supabase/server";

import { ROUTES } from "~/constants/routes";

function authRedirect(destination: URL) {
  return NextResponse.redirect(destination, {
    headers: {
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const requestedNext = request.nextUrl.searchParams.get("next");
  const destination = new URL(ROUTES.DASHBOARD, request.url);

  if (requestedNext?.startsWith("/") && !requestedNext.startsWith("//")) {
    const requestedDestination = new URL(requestedNext, request.url);
    if (requestedDestination.origin === destination.origin) {
      destination.pathname = requestedDestination.pathname;
      if (requestedDestination.pathname === "/dashboard/billing") {
        const plan = requestedDestination.searchParams.get("plan");
        if (plan === "starter" || plan === "pro")
          destination.searchParams.set("plan", plan);
      }
    }
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return authRedirect(destination);
    }
  }

  return authRedirect(new URL("/sign-in?error=auth", request.url));
}
