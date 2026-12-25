// Settlements, statements and reconciliation count days in UTC, unlike the reports
const DAY_MS = 86_400_000;

export const utcDay = (at: Date | number): string => new Date(at).toISOString().slice(0, 10);

export const utcYesterday = (now: Date = new Date()): string => utcDay(now.getTime() - DAY_MS);

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

// A real calendar day; 2026-02-31 is not one
export const isDay = (text: string | undefined): text is string =>
  !!text &&
  DAY_RE.test(text) &&
  !Number.isNaN(Date.parse(text)) &&
  utcDay(Date.parse(text)) === text;

// Last UTC day before an exclusive end instant
export const lastUtcDay = (exclusiveEnd: string): string => utcDay(Date.parse(exclusiveEnd) - 1);
