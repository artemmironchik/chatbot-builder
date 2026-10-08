import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { ROUTES } from "~/constants/routes";

import { env } from "~/env";

export async function updateSession(request: NextRequest) {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!(url && anonKey)) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, options, value } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const signedIn = !error && Boolean(data?.claims?.sub);
  const pathname = request.nextUrl.pathname;
  const navigation = request.method === "GET" || request.method === "HEAD";
  const privatePage =
    pathname === ROUTES.DASHBOARD ||
    pathname.startsWith(`${ROUTES.DASHBOARD}/`);
  const authPage = pathname === "/sign-in" || pathname === "/sign-up";

  if (navigation && ((!signedIn && privatePage) || (signedIn && authPage))) {
    const destination = request.nextUrl.clone();
    const selectedPlan = destination.searchParams.get("plan");
    destination.pathname = signedIn ? ROUTES.DASHBOARD : ROUTES.SIGN_IN;
    destination.search = "";

    if (signedIn && (selectedPlan === "starter" || selectedPlan === "pro")) {
      destination.pathname = "/dashboard/billing";
      destination.searchParams.set("plan", selectedPlan);
    }

    const redirect = NextResponse.redirect(destination);
    for (const cookie of response.cookies.getAll())
      redirect.cookies.set(cookie);

    return redirect;
  }
  return response;
}
