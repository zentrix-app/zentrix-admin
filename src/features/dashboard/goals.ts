import {
  type AnalyticsTenant,
  CommissionKind,
  Dim,
  GoalFact,
  Measure
} from '@/features/analytics/api/types';
import { goalTotal, totalOf } from '@/features/analytics/lib/engine';
import { selectedTenants } from '@/features/analytics/lib/filters';
import { StatementStatus } from '@/features/tenants/api/types';
import { EMPTY } from './format';
import type { OverviewModel } from './hooks/use-overview-data';

export enum GoalStatus {
  MET = 'MET',
  MISSED = 'MISSED',
  // Nothing to measure in this period, which is neither good nor bad
  NO_DATA = 'NO_DATA'
}

export interface Goal {
  key: string;
  label: string;
  target: string;
  value: string;
  status: GoalStatus;
  // Bar fill, 0–100
  bar: number;
}

const LINKED_TARGET = 0.9;
const FAST_WD_TARGET = 0.98;
const CLAWBACK_CAP = 0.03;
const PERCENT = 100;

const pct = (ratio: number): string => `${(ratio * PERCENT).toFixed(1)}%`;
// Null when there is nothing to divide by
const ratioOf = (part: number, whole: number): number | null => (whole > 0 ? part / whole : null);

type Measured = Pick<Goal, 'value' | 'status' | 'bar'>;

const NO_DATA: Measured = { value: EMPTY, status: GoalStatus.NO_DATA, bar: 0 };

const measured = (value: string, met: boolean, bar: number): Measured => ({
  value,
  status: met ? GoalStatus.MET : GoalStatus.MISSED,
  bar: Math.min(PERCENT, bar * PERCENT)
});

const atLeast = (ratio: number | null, target: number): Measured =>
  ratio === null ? NO_DATA : measured(pct(ratio), ratio >= target, ratio);

const atMost = (ratio: number | null, cap: number): Measured =>
  ratio === null ? NO_DATA : measured(pct(ratio), ratio <= cap, ratio / cap);

// Days with a statement due, and those where every due statement was fully processed.
// A tenant owes statements from its first one on, so one still being set up does not fail every day
export function countStatementDays(tenants: AnalyticsTenant[], days: string[]) {
  const sending = tenants.flatMap(({ statements }) => {
    const [first] = Object.keys(statements).toSorted();
    return first ? [{ first, statements }] : [];
  });
  let due = 0;
  let done = 0;
  for (const day of days) {
    const expected = sending.filter((t) => t.first <= day);
    if (!expected.length) continue;
    due += 1;
    if (expected.every((t) => t.statements[day] === StatementStatus.PROCESSED)) done += 1;
  }
  return { due, done };
}

// Operating goals over the selected tenants and period; activeTenants is undefined until it is known
export function computeGoals(model: OverviewModel, activeTenants?: ReadonlySet<string>): Goal[] {
  const { ds, query, cur } = model;
  const codes = new Set(selectedTenants(ds, query));
  const tenants = ds.tenants.filter(
    (t) => codes.has(t.code) && (!activeTenants || activeTenants.has(t.code))
  );

  const linked = ratioOf(
    goalTotal(ds, query, GoalFact.LINKED, cur),
    totalOf(ds, query, Measure.MEMBER_TOTAL, cur)
  );

  // Today's statement only arrives tomorrow, so the goal covers days up to yesterday
  const { due, done } = countStatementDays(
    tenants,
    ds.days.slice(cur.start, cur.end).filter((d) => d < ds.asOf)
  );

  const fast = ratioOf(
    goalTotal(ds, query, GoalFact.WD_FAST, cur),
    goalTotal(ds, query, GoalFact.WD_CONFIRMED, cur)
  );

  const gross = { ...query, filters: { ...query.filters, [Dim.KIND]: [CommissionKind.PROCESSED] } };
  const clawedBack = totalOf(ds, gross, Measure.CLAWBACK, cur);
  const clawback = ratioOf(clawedBack, totalOf(ds, gross, Measure.COMMISSION, cur));

  return [
    {
      key: 'linked',
      label: 'Trader liên kết đại lý',
      target: `mục tiêu ≥ ${LINKED_TARGET * PERCENT}%`,
      ...atLeast(linked, LINKED_TARGET)
    },
    {
      key: 'statements',
      label: 'Sao kê xử lý đủ',
      target: due ? `mục tiêu ${due}/${due}` : 'chưa sàn nào gửi sao kê',
      ...(due ? measured(`${done}/${due} ngày`, done === due, done / due) : NO_DATA)
    },
    {
      // The backend times a withdrawal from its request, so waiting for an approval counts
      key: 'fast-wd',
      label: 'Rút xong < 5 phút, gồm chờ duyệt',
      target: `mục tiêu ≥ ${FAST_WD_TARGET * PERCENT}%`,
      ...atLeast(fast, FAST_WD_TARGET)
    },
    {
      key: 'clawback',
      label: 'Thu hồi / hoa hồng trước thu hồi',
      target: `mục tiêu ≤ ${CLAWBACK_CAP * PERCENT}%`,
      // Clawbacks with no commission left are the worst case, not a missing figure
      ...(clawback === null && clawedBack > 0
        ? measured('> 100%', false, 1)
        : atMost(clawback, CLAWBACK_CAP))
    }
  ];
}
