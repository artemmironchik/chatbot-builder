import { type NextRequest, NextResponse } from "next/server";

import { ROUTES } from "~/constants/routes";

export function GET(request: NextRequest) {
  const destination = request.nextUrl.clone();
  destination.pathname = `${ROUTES.DASHBOARD}${request.nextUrl.pathname.slice(
    "/app".length
  )}`;

  destination.search = "";
  destination.hash = "";

  return NextResponse.redirect(destination, {
    headers: {
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
