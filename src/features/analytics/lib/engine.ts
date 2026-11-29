// Aggregates the dataset under filters; every breakdown sums to the matching total
import { MEASURE_DIGITS } from '../api/anchors';
import { type AnalyticsDataset, CommissionKind, Dim, type DimOption, Measure } from '../api/types';
import { apportion, sum } from './apportion';
import {
  activeIds,
  type AnalyticsQuery,
  type Filters,
  narrow,
  selectedCities,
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

const STATIC_DIMS = [Dim.TIER, Dim.SYMBOL, Dim.ACCOUNT] as const;
const KIND_MEASURE: Record<CommissionKind, Measure> = {
  [CommissionKind.PROCESSED]: Measure.COMMISSION,
  [CommissionKind.CLAWBACK]: Measure.CLAWBACK
};

export const measureDigits = (m: Measure): number =>
  m === Measure.MEMBER_TOTAL ? 0 : MEASURE_DIGITS[m];

// Commission follows the kind filter (processed by default, clawback on request)
function measureParts(measure: Measure, filters: Filters): Measure[] {
  if (measure !== Measure.COMMISSION) return [measure];
  const kinds = activeIds(filters, Dim.KIND) ?? [CommissionKind.PROCESSED];
  return kinds.map((k) => KIND_MEASURE[k as CommissionKind]).filter(Boolean);
}

const shareSum = (table: Record<string, number> | undefined, ids: string[]): number =>
  sum(ids.map((id) => table?.[id] ?? 0));

function staticMult(ds: AnalyticsDataset, filters: Filters, tenant: string, measure: Measure) {
  const shares = ds.shares[tenant] ?? {};
  let mult = 1;
  for (const dim of STATIC_DIMS) {
    const ids = activeIds(filters, dim);
    if (ids) mult *= shareSum(shares[dim], ids);
  }
  const cities = selectedCities(ds, filters);
  if (cities) mult *= shareSum(shares[Dim.CITY], cities);
  const sizes = activeIds(filters, Dim.WD_SIZE);
  const wd = ds.wdShares[measure];
  if (sizes && wd) mult *= shareSum(wd, sizes);
  return mult;
}

// Agent share of a tenant on day i; 1 when no agent filter
function agentMult(ds: AnalyticsDataset, filters: Filters, tenant: string) {
  const ids = activeIds(filters, Dim.AGENT);
  if (!ids) return () => 1;
  const own = ds.options[Dim.AGENT].filter((a) => a.tenant === tenant && ids.includes(a.id));
  const rows = own.map((a) => ds.agentShares[a.id] ?? []);
  return (i: number) => sum(rows.map((r) => r[i] ?? 0));
}

// Daily values for days [start, end)
export function dailyValues(
  ds: AnalyticsDataset,
  q: AnalyticsQuery,
  measure: Measure,
  { start, end }: PeriodIndex
): number[] {
  const out = Array.from({ length: Math.max(0, end - start) }, () => 0);
  for (const tenant of selectedTenants(ds, q)) {
    const agents = agentMult(ds, q.filters, tenant);
    for (const part of measureParts(measure, q.filters)) {
      const series = ds.series[tenant]?.[part] ?? [];
      const mult = staticMult(ds, q.filters, tenant, part);
      if (!mult) continue;
      for (let i = start; i < end; i++) out[i - start] += (series[i] ?? 0) * mult * agents(i);
    }
  }
  return out;
}

// Headcount at the end of the period, split like the other measures
function memberTotal(ds: AnalyticsDataset, q: AnalyticsQuery, at: number): number {
  return sum(
    selectedTenants(ds, q).map((code) => {
      const tenant = ds.tenants.find((t) => t.code === code);
      const mult = staticMult(ds, q.filters, code, Measure.MEMBER_TOTAL);
      return (tenant?.memberCount ?? 0) * mult * agentMult(ds, q.filters, code)(at);
    })
  );
}

export function totalOf(
  ds: AnalyticsDataset,
  q: AnalyticsQuery,
  measure: Measure,
  period: PeriodIndex
): number {
  if (measure === Measure.MEMBER_TOTAL) return memberTotal(ds, q, period.end - 1);
  return sum(dailyValues(ds, q, measure, period));
}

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

// Rows sorted by value; rounded so they add up to the rounded total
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
