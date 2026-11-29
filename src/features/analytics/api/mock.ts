// Sample analytics dataset; replace once a metrics API exists in the backend
import { MOCK_TENANT_STATEMENTS, MOCK_TENANTS } from '@/features/tenants/api/mock';
import { StatementStatus } from '@/features/tenants/api/types';
import { addDays } from '../lib/dates';
import {
  ACCOUNT_OPTIONS,
  AGENT_SEEDS,
  CITY_SEEDS,
  COUNTRY_OPTIONS,
  COUNTRY_SHARES,
  FAST_WITHDRAWAL_RATIO,
  KIND_OPTIONS,
  SYMBOL_OPTIONS,
  TENANT_SHARES,
  TENANT_SHORT,
  TIER_OPTIONS,
  WD_AMOUNT_SHARES,
  WD_COUNT_SHARES,
  WD_SIZE_OPTIONS
} from './catalog';
import { buildAgentShares, buildTenantSeries } from './mock-series';
import { type AnalyticsDataset, type AnalyticsTenant, Dim, type DimOption, Measure } from './types';

export const ANALYTICS_AS_OF = '2026-11-08';
// Two 180-day periods so the longest custom range still has a previous period
export const ANALYTICS_DAY_COUNT = 366;

const ISSUE_STATUSES = new Set([StatementStatus.PARTIAL, StatementStatus.FAILED]);

function toTenant(t: (typeof MOCK_TENANTS)[number]): AnalyticsTenant {
  const members = t.memberCount ?? 0;
  return {
    code: t.code,
    name: t.name,
    short: TENANT_SHORT[t.code] ?? t.name,
    initial: t.initial,
    markTone: t.markTone,
    memberCount: members,
    linkedCount: members - (t.unlinkedCount ?? 0),
    fastWithdrawalRatio: FAST_WITHDRAWAL_RATIO[t.code] ?? 1,
    statementIssueDays: (MOCK_TENANT_STATEMENTS[t.code] ?? [])
      .filter((s) => ISSUE_STATUSES.has(s.status))
      .map((s) => s.date)
  };
}

function buildOptions(tenants: AnalyticsTenant[]): Record<Dim, DimOption[]> {
  return {
    [Dim.TENANT]: tenants.map((t) => ({
      id: t.code,
      label: t.name,
      initials: t.initial,
      tone: t.markTone
    })),
    [Dim.TIER]: TIER_OPTIONS,
    [Dim.AGENT]: AGENT_SEEDS.map(({ anchor: _anchor, ...agent }) => agent),
    [Dim.SYMBOL]: SYMBOL_OPTIONS,
    [Dim.COUNTRY]: COUNTRY_OPTIONS,
    [Dim.CITY]: CITY_SEEDS.map(({ weight: _weight, ...city }) => city),
    [Dim.ACCOUNT]: ACCOUNT_OPTIONS,
    [Dim.WD_SIZE]: WD_SIZE_OPTIONS,
    [Dim.KIND]: KIND_OPTIONS
  };
}

const CITY_SHARES = Object.fromEntries(
  CITY_SEEDS.map((c) => [c.id, (COUNTRY_SHARES[c.parent] ?? 0) * c.weight])
);

export function buildDataset(): AnalyticsDataset {
  const days = Array.from({ length: ANALYTICS_DAY_COUNT }, (_, i) =>
    addDays(ANALYTICS_AS_OF, i - ANALYTICS_DAY_COUNT + 1)
  );
  const tenants = MOCK_TENANTS.map(toTenant);
  return {
    asOf: ANALYTICS_AS_OF,
    days,
    tenants,
    options: buildOptions(tenants),
    series: Object.fromEntries(tenants.map((t) => [t.code, buildTenantSeries(days, t.code)])),
    shares: Object.fromEntries(
      tenants.map((t) => {
        const split = TENANT_SHARES[t.code] ?? TENANT_SHARES.sanc;
        return [
          t.code,
          {
            [Dim.TIER]: split.tier,
            [Dim.SYMBOL]: split.symbol,
            [Dim.ACCOUNT]: split.account,
            [Dim.CITY]: CITY_SHARES
          }
        ];
      })
    ),
    wdShares: { [Measure.WD_COUNT]: WD_COUNT_SHARES, [Measure.WD_AMOUNT]: WD_AMOUNT_SHARES },
    agentShares: buildAgentShares(days)
  };
}
