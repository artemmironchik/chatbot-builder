/** Normalize RHF's `File | File[] | null | undefined` to `File[]` for primitives that always expect arrays. */
export function toFileArray(value: unknown): File[] {
  if (value instanceof File) return [value];
  if (Array.isArray(value)) {
    return value.filter((item): item is File => item instanceof File);
  }
  return [];
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

/** Format a byte count as a human-readable string, clamped at TB to avoid `undefined` units. */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    BYTE_UNITS.length - 1
  );
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${BYTE_UNITS[i]}`;
}
