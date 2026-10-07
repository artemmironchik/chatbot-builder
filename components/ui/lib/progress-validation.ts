export const DEFAULT_PROGRESS_MAX = 100;

export function isValidNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function isValidMaxNumber(max: unknown): max is number {
  return isValidNumber(max) && max > 0;
}

export function isValidValueNumber(
  value: unknown,
  min: number,
  max: number
): value is number {
  return isValidNumber(value) && value <= max && value >= min;
}

export function getDefaultValueText(
  value: number,
  min: number,
  max: number
): string {
  // Degenerate range (max === min) is treated as 0%, not 100%, to avoid showing
  // "complete" on uninitialised progress bars where the consumer hasn't supplied min/max yet.
  const percentage = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return `${Math.round(percentage)}%`;
}

export function getInvalidValueError(
  propValue: string,
  componentName: string
): string {
  return `Invalid prop \`value\` of value \`${propValue}\` supplied to \`${componentName}\`. The \`value\` prop must be a number between \`min\` and \`max\` (inclusive), or \`null\`/\`undefined\` for indeterminate progress. The value will be clamped to the valid range.`;
}

export function getInvalidMaxError(
  propValue: string,
  componentName: string
): string {
  return `Invalid prop \`max\` of value \`${propValue}\` supplied to \`${componentName}\`. Only numbers greater than 0 are valid. Defaulting to ${DEFAULT_PROGRESS_MAX}.`;
}
