import { monthEndMs, reportMonth } from '@/lib/report-day';
import type { InvoiceDto, InvoiceLineKind, MrrSegmentDto } from './api/types';

const DAY_MS = 86_400_000;
const PCT = 100;
const CENTS = 100;

export const round2 = (n: number): number => Math.round(n * CENTS) / CENTS;

export const sum = (values: number[]): number => round2(values.reduce((a, v) => a + v, 0));

export const linesTotal = (invoice: InvoiceDto, kind: InvoiceLineKind): number =>
  sum(invoice.lines.filter((l) => l.kind === kind).map((l) => l.amountUsd));

// Instant a month is measured at: its last millisecond, or "still open" for the running month
export const measuredAt = (month: string, asOf: string): number =>
  month >= reportMonth(asOf) ? Number.MAX_SAFE_INTEGER : monthEndMs(month) - 1;

export const isLiveAt = (segment: MrrSegmentDto, at: number): boolean =>
  Date.parse(segment.from) <= at && (!segment.to || at < Date.parse(segment.to));

// Monthly recurring revenue of the paid segments live at the given instant
export const mrrAt = (segments: MrrSegmentDto[], at: number): number =>
  sum(segments.filter((s) => isLiveAt(s, at)).map((s) => s.monthlyUsd));

// Whole days between two report days (YYYY-MM-DD)
export const daysBetween = (fromDay: string, toDay: string): number =>
  Math.round((Date.parse(toDay) - Date.parse(fromDay)) / DAY_MS);

// Undefined without a base: growth from zero has no percentage
export const pctChange = (current: number, previous: number): number | undefined =>
  previous ? ((current - previous) / previous) * PCT : undefined;
