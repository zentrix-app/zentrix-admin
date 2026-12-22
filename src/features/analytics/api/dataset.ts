import { markInitial } from '@/features/tenants/utils/format';
import { initialsOf, num, toneOf } from '@/lib/identity';
import type { AdminAnalyticsRaw } from '@/lib/services/admin.types';
import { addDays, daysBetween } from '../lib/dates';
import { KIND_OPTIONS, TIER_OPTIONS, wdSizeOptions } from './catalog';
import {
  type AnalyticsDataset,
  Dim,
  type DimOption,
  type FactKey,
  type FactRow,
  GoalFact,
  Measure,
  WdSize
} from './types';

// Calendar day of an instant in the report time zone, YYYY-MM-DD
const dayIn = (iso: string, timeZone: string): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date(iso));

const emptyFacts = (): Record<FactKey, FactRow[]> =>
  Object.fromEntries(
    [...Object.values(Measure), ...Object.values(GoalFact)].map((k) => [k, []])
  ) as unknown as Record<FactKey, FactRow[]>;

// Tenant, tier and agent keys every fact carries; facts outside an F1 branch have no agent
const base = (r: { t: string; r: string; a: string }) => ({
  [Dim.TENANT]: r.t,
  [Dim.TIER]: r.r,
  ...(r.a ? { [Dim.AGENT]: r.a } : {})
});

// Distinct non-empty values as options, alphabetical
const distinct = (values: string[]): DimOption[] =>
  [...new Set(values.filter(Boolean))].toSorted().map((id) => ({ id, label: id }));

export function toDataset(raw: AdminAnalyticsRaw): AnalyticsDataset {
  const first = dayIn(raw.from, raw.time_zone);
  const asOf = dayIn(raw.to, raw.time_zone);
  const days = Array.from({ length: daysBetween(first, asOf) + 1 }, (_, i) => addDays(first, i));
  const facts = emptyFacts();
  const push = (key: FactKey, i: number, keys: FactRow['keys'], v: number) => {
    if (v) facts[key].push({ i, keys, v });
  };
  const at = (d: string) => daysBetween(first, d);

  for (const r of raw.commission) {
    const keys = { ...base(r), [Dim.SYMBOL]: r.s, [Dim.ACCOUNT]: r.k };
    push(Measure.COMMISSION, at(r.d), keys, num(r.commission));
    push(Measure.CLAWBACK, at(r.d), keys, num(r.clawback));
  }
  for (const r of raw.trades) {
    const keys = { ...base(r), [Dim.SYMBOL]: r.s, [Dim.ACCOUNT]: r.k };
    push(Measure.LOT, at(r.d), keys, num(r.lots));
    push(Measure.TRADES, at(r.d), keys, r.trades);
  }
  for (const r of raw.new_members) push(Measure.NEW_MEMBERS, at(r.d), base(r), r.n);
  for (const r of raw.member_totals) {
    push(Measure.MEMBER_TOTAL, -1, base(r), r.n);
    push(GoalFact.LINKED, -1, base(r), r.linked);
  }
  for (const r of raw.withdrawals) {
    const keys = { ...base(r), [Dim.WD_SIZE]: r.large ? WdSize.LARGE : WdSize.SMALL };
    push(Measure.WD_COUNT, at(r.d), keys, r.n);
    push(Measure.WD_AMOUNT, at(r.d), keys, num(r.amount));
    push(GoalFact.WD_CONFIRMED, at(r.d), keys, r.confirmed);
    push(GoalFact.WD_FAST, at(r.d), keys, r.fast);
  }

  const tenants = raw.tenants.map((t) => ({
    code: t.code,
    name: t.name,
    initial: markInitial(t.name),
    markTone: toneOf(t.code),
    statements: Object.fromEntries(
      raw.statements.filter((s) => s.t === t.code).map((s) => [s.date, s.status])
    )
  }));
  const traded = [...raw.commission, ...raw.trades];

  return {
    asOf,
    days,
    tenants,
    facts,
    options: {
      [Dim.TENANT]: tenants.map((t) => ({
        id: t.code,
        label: t.name,
        initials: t.initial,
        tone: t.markTone
      })),
      [Dim.TIER]: TIER_OPTIONS,
      [Dim.AGENT]: raw.agents.map((a) => ({
        id: a.id,
        label: a.name,
        initials: initialsOf(a.name),
        tone: toneOf(a.id),
        tenant: a.tenant,
        joinedAt: dayIn(a.joined_at, raw.time_zone)
      })),
      [Dim.SYMBOL]: distinct(traded.map((r) => r.s)),
      [Dim.ACCOUNT]: distinct(traded.map((r) => r.k)),
      [Dim.WD_SIZE]: wdSizeOptions(raw.large_withdrawal_usdt),
      [Dim.KIND]: KIND_OPTIONS
    }
  };
}
