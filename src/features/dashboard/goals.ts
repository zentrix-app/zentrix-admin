import { CommissionKind, Dim, GoalFact, Measure } from '@/features/analytics/api/types';
import { goalTotal, totalOf } from '@/features/analytics/lib/engine';
import { selectedTenants } from '@/features/analytics/lib/filters';
import { StatementStatus } from '@/features/tenants/api/types';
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
  const { ds, query, cur } = model;
  const codes = new Set(selectedTenants(ds, query));
  const tenants = ds.tenants.filter((t) => codes.has(t.code));

  const linked = ratioOf(
    goalTotal(ds, query, GoalFact.LINKED, cur),
    totalOf(ds, query, Measure.MEMBER_TOTAL, cur)
  );

  // Today's statement only arrives tomorrow, so the goal covers days up to yesterday
  const statementDays = ds.days.slice(cur.start, cur.end).filter((d) => d < ds.asOf);
  // A day counts when every selected tenant has a fully processed statement for it
  const okDays = statementDays.filter(
    (d) => tenants.length > 0 && tenants.every((t) => t.statements[d] === StatementStatus.PROCESSED)
  ).length;

  const fast = ratioOf(
    goalTotal(ds, query, GoalFact.WD_FAST, cur),
    goalTotal(ds, query, GoalFact.WD_CONFIRMED, cur)
  );

  const gross = { ...query, filters: { ...query.filters, [Dim.KIND]: [CommissionKind.PROCESSED] } };
  const clawback = ratioOf(
    totalOf(ds, gross, Measure.CLAWBACK, cur),
    totalOf(ds, gross, Measure.COMMISSION, cur)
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
      target: `mục tiêu ${statementDays.length}/${statementDays.length}`,
      value: `${okDays}/${statementDays.length} ngày`,
      met: okDays === statementDays.length,
      bar: ratioOf(okDays, statementDays.length) * PERCENT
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
      label: 'Thu hồi / hoa hồng trước thu hồi',
      target: `mục tiêu ≤ ${CLAWBACK_CAP * PERCENT}%`,
      value: pct(clawback),
      met: clawback <= CLAWBACK_CAP,
      bar: Math.min(PERCENT, ratioOf(clawback, CLAWBACK_CAP) * PERCENT)
    }
  ];
}
