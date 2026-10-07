import { env } from "~/env";

export const ROUTES = {
  // PUBLIC ROUTES
  HOME: "/",
  SHOWCASE: "/showcase",
  DASHBOARD: "/dashboard",
  SIGN_IN: "/sign-in",
  UNAUTHENTICATED: "/unauthenticated",
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];

export const baseUrl = env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, "");
export const getUrl = (route: Route | (string & {})) => `${baseUrl}${route}`;
