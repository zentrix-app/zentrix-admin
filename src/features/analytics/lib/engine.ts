// Sums fact rows under filters; no shares or estimates, every figure is a backend total
import {
  type AnalyticsDataset,
  CommissionKind,
  Dim,
  type DimOption,
  type FactKey,
  GoalFact,
  MEASURE_DIGITS,
  Measure
} from '../api/types';
import { apportion, sum } from './apportion';
import {
  activeIds,
  type AnalyticsQuery,
  type Filters,
  narrow,
  onlyKind,
  selectedTenants
} from './filters';

export interface PeriodIndex {
  start: number;
  end: number;
}

export interface BreakdownRow {
  option: DimOption;
  value: number;
}

const NET_COMMISSION: [Measure, number][] = [
  [Measure.COMMISSION, 1],
  [Measure.CLAWBACK, -1]
];
const KIND_PARTS: Record<CommissionKind, [Measure, number][]> = {
  [CommissionKind.PROCESSED]: [[Measure.COMMISSION, 1]],
  [CommissionKind.CLAWBACK]: [[Measure.CLAWBACK, 1]]
};

const WITHDRAWAL_FACTS = new Set<FactKey>([
  Measure.WD_COUNT,
  Measure.WD_AMOUNT,
  GoalFact.WD_CONFIRMED,
  GoalFact.WD_FAST
]);
const HEADCOUNT_FACTS = new Set<FactKey>([Measure.MEMBER_TOTAL, GoalFact.LINKED]);

export const measureDigits = (m: Measure): number => MEASURE_DIGITS[m];

// Commission is net of clawbacks; a filter on one kind alone shows that kind as a positive amount
function measureParts(measure: Measure, filters: Filters): [Measure, number][] {
  if (measure !== Measure.COMMISSION) return [[measure, 1]];
  const kind = onlyKind(filters);
  return kind ? KIND_PARTS[kind] : NET_COMMISSION;
}

// Filters checked against row keys; kind picks the measure and size only splits withdrawals
function rowFilters(key: FactKey, filters: Filters): [Dim, Set<string>][] {
  const out: [Dim, Set<string>][] = [];
  for (const dim of Object.values(Dim)) {
    if (dim === Dim.TENANT || dim === Dim.KIND) continue;
    if (dim === Dim.WD_SIZE && !WITHDRAWAL_FACTS.has(key)) continue;
    const ids = activeIds(filters, dim);
    if (ids) out.push([dim, new Set(ids)]);
  }
  return out;
}

// Adds matching rows into one bucket per day of the period (one bucket for headcounts)
function collect(ds: AnalyticsDataset, q: AnalyticsQuery, key: FactKey, period: PeriodIndex) {
  const headcount = HEADCOUNT_FACTS.has(key);
  const out = Array.from(
    { length: headcount ? 1 : Math.max(0, period.end - period.start) },
    () => 0
  );
  const tenants = new Set(selectedTenants(ds, q));
  const checks = rowFilters(key, q.filters);
  for (const row of ds.facts[key]) {
    if (!tenants.has(row.keys[Dim.TENANT] ?? '')) continue;
    if (!headcount && (row.i < period.start || row.i >= period.end)) continue;
    // A row without the filtered dimension (e.g. symbol on signups) cannot match it
    if (checks.some(([dim, ids]) => !ids.has(row.keys[dim] ?? ''))) continue;
    out[headcount ? 0 : row.i - period.start] += row.v;
  }
  return out;
}

// Daily values for days [start, end)
export function dailyValues(
  ds: AnalyticsDataset,
  q: AnalyticsQuery,
  measure: Measure,
  period: PeriodIndex
): number[] {
  const out = Array.from({ length: Math.max(0, period.end - period.start) }, () => 0);
  if (measure === Measure.MEMBER_TOTAL) return out;
  for (const [part, sign] of measureParts(measure, q.filters)) {
    collect(ds, q, part, period).forEach((v, i) => (out[i] += sign * v));
  }
  return out;
}

export function totalOf(
  ds: AnalyticsDataset,
  q: AnalyticsQuery,
  measure: Measure,
  period: PeriodIndex
): number {
  if (measure === Measure.MEMBER_TOTAL) return sum(collect(ds, q, measure, period));
  return sum(dailyValues(ds, q, measure, period));
}

// Goal counters (confirmed and fast withdrawals, linked members) under the same filters
export const goalTotal = (
  ds: AnalyticsDataset,
  q: AnalyticsQuery,
  key: GoalFact,
  period: PeriodIndex
): number => sum(collect(ds, q, key, period));

// Options left by the current filter (and tenant scope for tenants/agents)
export function visibleOptions(ds: AnalyticsDataset, q: AnalyticsQuery, dim: Dim): DimOption[] {
  const tenants = new Set(selectedTenants(ds, { ...q, filters: {} }));
  const ids = activeIds(q.filters, dim);
  return ds.options[dim].filter((o) => {
    if (dim === Dim.TENANT && !tenants.has(o.id)) return false;
    if (dim === Dim.AGENT && !tenants.has(o.tenant ?? '')) return false;
    return !ids || ids.includes(o.id);
  });
}

// Rows sorted by value; rounded so they add up to their rounded sum
export function breakdown(
  ds: AnalyticsDataset,
  q: AnalyticsQuery,
  dim: Dim,
  measure: Measure,
  period: PeriodIndex
): BreakdownRow[] {
  const options = visibleOptions(ds, q, dim);
  const raw = options.map((option) => {
    const filters = narrow(q.filters, dim, option.id);
    return filters ? totalOf(ds, { ...q, filters }, measure, period) : 0;
  });
  const values = apportion(raw, sum(raw), measureDigits(measure));
  return options
    .map((option, i) => ({ option, value: values[i] }))
    .toSorted((a, b) => b.value - a.value);
}
