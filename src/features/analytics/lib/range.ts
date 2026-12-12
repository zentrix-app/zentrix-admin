import { addDays, daysBetween, formatSpan, monthStart } from './dates';

export enum MetricsRange {
  DAYS_7 = '7d',
  DAYS_30 = '30d',
  DAYS_90 = '90d',
  MTD = 'mtd',
  LAST_MONTH = 'lm',
  CUSTOM = 'custom'
}

export const RANGE_LABEL: Record<MetricsRange, string> = {
  [MetricsRange.DAYS_7]: '7 ngày qua',
  [MetricsRange.DAYS_30]: '30 ngày qua',
  [MetricsRange.DAYS_90]: '90 ngày qua',
  [MetricsRange.MTD]: 'Từ đầu tháng',
  [MetricsRange.LAST_MONTH]: 'Tháng trước',
  [MetricsRange.CUSTOM]: 'Tuỳ chọn'
};

export const PRESET_RANGES = [
  MetricsRange.DAYS_7,
  MetricsRange.DAYS_30,
  MetricsRange.DAYS_90,
  MetricsRange.MTD,
  MetricsRange.LAST_MONTH
] as const;

const PRESET_DAYS: Partial<Record<MetricsRange, number>> = {
  [MetricsRange.DAYS_7]: 7,
  [MetricsRange.DAYS_30]: 30,
  [MetricsRange.DAYS_90]: 90
};

export const MAX_RANGE_DAYS = 180;

export interface RangeSpec {
  range: MetricsRange;
  // Custom bounds, ISO dates
  from?: string;
  to?: string;
}

// Day indices: [prevStart, start) previous period, [start, end) selected period
export interface RangeWindow {
  start: number;
  end: number;
  prevStart: number;
  length: number;
  from: string;
  to: string;
  label: string;
  prevLabel: string;
  span: string;
}

// Earliest day a custom range may start so its previous period still has data
export const customMinDate = (days: string[]): string => days[MAX_RANGE_DAYS] ?? days[0];

function bounds(asOf: string, days: string[], spec: RangeSpec): [string, string] {
  const preset = PRESET_DAYS[spec.range];
  if (preset) return [addDays(asOf, 1 - preset), asOf];
  if (spec.range === MetricsRange.MTD) return [monthStart(asOf), asOf];
  if (spec.range === MetricsRange.LAST_MONTH) {
    const end = addDays(monthStart(asOf), -1);
    return [monthStart(end), end];
  }
  const min = customMinDate(days);
  const clamp = (iso: string | undefined, fallback: string) =>
    !iso || iso < min ? (iso ? min : fallback) : iso > asOf ? asOf : iso;
  let to = clamp(spec.to, asOf);
  let from = clamp(spec.from, addDays(to, -29));
  if (from > to) [from, to] = [to, from];
  if (daysBetween(from, to) >= MAX_RANGE_DAYS) from = addDays(to, 1 - MAX_RANGE_DAYS);
  return [from, to];
}

export function resolveRange(days: string[], asOf: string, spec: RangeSpec): RangeWindow {
  const [from, to] = bounds(asOf, days, spec);
  const start = Math.max(0, daysBetween(days[0], from));
  const end = daysBetween(days[0], to) + 1;
  const length = end - start;
  const span = formatSpan(from, to);
  return {
    start,
    end,
    prevStart: Math.max(0, start - length),
    length,
    from,
    to,
    label: spec.range === MetricsRange.CUSTOM ? span : RANGE_LABEL[spec.range],
    prevLabel: `${length} ngày trước đó`,
    span
  };
}
