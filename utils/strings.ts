import { OPTIONAL_VALUE } from "~/constants/strings";

export function formatOptionalValue<T>(value: T, formatter?: (v: T) => string) {
  if (!value && typeof value !== "boolean") {
    return OPTIONAL_VALUE;
  }
  if (formatter) {
    return formatter(value);
  }
  return value;
}

export const booleanToString = (value: boolean | null | undefined) =>
  value ? "Yes" : "No";

export function humanize(input: string): string {
  // Remove hyphens, split camelCase
  return input
    .replace(/([a-z])([A-Z])/g, "$1 $2") // Split camelCase
    .toLowerCase()

    .replace(/[-_]+/g, " ") // Replace hyphens and underscores with spaces
    .replace(/^\w/g, (c) => c.toUpperCase())
    .trim(); // Trim any extra spaces
}

export function toSentenceCase(str: string) {
  return str
    .replace(/_/g, " ")
    .replace(/([A-Z])/g, " $1")
    .toLowerCase()
    .replace(/^\w/g, (c) => c.toUpperCase())
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getFirstQueryParamName(url: string): string | null {
  const regex = /[?&]([^=&#]+)=/g;
  const match = regex.exec(url);
  return match ? (match[1] ?? null) : null;
}

export const getInitials = (firstName?: string, lastName?: string): string => {
  if (!(firstName || lastName)) {
    return OPTIONAL_VALUE;
  }
  return `${firstName?.charAt(0).toUpperCase() ?? ""}${lastName?.charAt(0).toUpperCase() ?? ""}`;
};

export const padIndex = (idx: number): string =>
  idx < 9 ? `0${idx + 1}` : `${idx + 1}`;

export const sanitizeSegment = (segment: string): string =>
  segment.toLowerCase().replaceAll(" ", "_");
