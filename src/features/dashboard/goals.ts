import { Dim, Measure } from '@/features/analytics/api/types';
import { sum } from '@/features/analytics/lib/apportion';
import { totalOf } from '@/features/analytics/lib/engine';
import { selectedTenants, withoutDim } from '@/features/analytics/lib/filters';
import type { OverviewModel } from './hooks/use-overview-data';

export interface Goal {
  key: string;
  label: string;
  target: string;
  value: string;
  met: boolean;
  // Bar fill, 0–100
  bar: number;
}

const LINKED_TARGET = 0.9;
const FAST_WD_TARGET = 0.98;
const CLAWBACK_CAP = 0.03;
const PERCENT = 100;

const pct = (ratio: number): string => `${(ratio * PERCENT).toFixed(1)}%`;
const ratioOf = (part: number, whole: number): number => (whole > 0 ? part / whole : 0);

// Operating goals over the selected tenants and period
export function computeGoals(model: OverviewModel): Goal[] {
  const { ds, query, cur, win } = model;
  const codes = new Set(selectedTenants(ds, query));
  const tenants = ds.tenants.filter((t) => codes.has(t.code));

  const linked = ratioOf(
    sum(tenants.map((t) => t.linkedCount)),
    sum(tenants.map((t) => t.memberCount))
  );

  const issues = new Set(
    tenants.flatMap((t) => t.statementIssueDays).filter((d) => d >= win.from && d <= win.to)
  );
  const okDays = win.length - issues.size;

  const wdCounts = tenants.map((t) =>
    totalOf(
      ds,
      { ...query, filters: { ...query.filters, [Dim.TENANT]: [t.code] } },
      Measure.WD_COUNT,
      cur
    )
  );
  const fast = ratioOf(
    sum(tenants.map((t, i) => t.fastWithdrawalRatio * wdCounts[i])),
    sum(wdCounts)
  );

  const noKind = { ...query, filters: withoutDim(query.filters, Dim.KIND) };
  const clawback = ratioOf(
    totalOf(ds, noKind, Measure.CLAWBACK, cur),
    totalOf(ds, noKind, Measure.COMMISSION, cur)
  );

  return [
    {
      key: 'linked',
      label: 'Trader liên kết đại lý',
      target: `mục tiêu ≥ ${LINKED_TARGET * PERCENT}%`,
      value: pct(linked),
      met: linked >= LINKED_TARGET,
      bar: linked * PERCENT
    },
    {
      key: 'statements',
      label: 'Sao kê xử lý đủ',
      target: `mục tiêu ${win.length}/${win.length}`,
      value: `${okDays}/${win.length} ngày`,
      met: okDays === win.length,
      bar: ratioOf(okDays, win.length) * PERCENT
    },
    {
      key: 'fast-wd',
      label: 'Lệnh rút xong < 5 phút',
      target: `mục tiêu ≥ ${FAST_WD_TARGET * PERCENT}%`,
      value: pct(fast),
      met: fast >= FAST_WD_TARGET,
      bar: fast * PERCENT
    },
    {
      key: 'clawback',
      label: 'Thu hồi / hoa hồng',
      target: `mục tiêu ≤ ${CLAWBACK_CAP * PERCENT}%`,
      value: pct(clawback),
      met: clawback <= CLAWBACK_CAP,
      bar: Math.min(PERCENT, ratioOf(clawback, CLAWBACK_CAP) * PERCENT)
    }
  ];
}
