import { type NextRequest, NextResponse } from "next/server";

import { ROUTES } from "~/constants/routes";

export function GET(request: NextRequest) {
  const destination = request.nextUrl.clone();
  destination.pathname = `${ROUTES.DASHBOARD}${request.nextUrl.pathname.slice(
    "/app".length
  )}`;

  return NextResponse.redirect(destination);
}
