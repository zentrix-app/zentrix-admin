// Design sample statements; broker-svc has no statement list endpoint yet
import { StatementStatus } from '@/features/tenants/api/types';
import { StatementRow, StatementSource } from '../types';

const DAYS_PER_TENANT = 30;
const LATEST_DAY = '2026-11-07';
const MS_PER_DAY = 86_400_000;
const COMMISSION_PER_TRADE = 8;

const dayOffset = (offset: number) =>
  new Date(Date.parse(`${LATEST_DAY}T00:00:00Z`) - offset * MS_PER_DAY).toISOString().slice(0, 10);

// Pulled the next morning at 02:00 UTC
const pulledAt = (date: string) =>
  new Date(Date.parse(`${date}T02:00:00Z`) + MS_PER_DAY).toISOString();

type Seed = Omit<StatementRow, 'id' | 'tenantCode' | 'pulledAt' | 'rejected'> &
  Partial<Pick<StatementRow, 'rejected'>>;

const EXNESS_RECENT: Seed[] = [
  {
    date: '2026-11-07',
    status: StatementStatus.PARTIAL,
    tradeCount: 162,
    revokedCount: 1,
    commissionUsd: 1296.4,
    source: StatementSource.AUTO,
    receivedLines: 164,
    totalsMatch: true,
    rejected: [
      { kind: 'TRADE', ref: '88812411', reason: 'close_time is required' },
      { kind: 'TRADE', ref: '88812417', reason: 'close_time is required' }
    ]
  },
  {
    date: '2026-11-06',
    status: StatementStatus.PROCESSED,
    tradeCount: 158,
    revokedCount: 0,
    commissionUsd: 1264,
    source: StatementSource.AUTO,
    receivedLines: 158,
    totalsMatch: true
  },
  {
    date: '2026-11-05',
    status: StatementStatus.FAILED,
    source: StatementSource.AUTO,
    sourceNote: 'tổng lệch',
    receivedLines: 166,
    totalsMatch: false,
    rejected: [{ kind: 'FILE', ref: 'totals', reason: 'Tổng không khớp các dòng' }]
  },
  {
    date: '2026-11-04',
    status: StatementStatus.PROCESSED,
    tradeCount: 171,
    revokedCount: 2,
    commissionUsd: 1368.8,
    source: StatementSource.AUTO,
    receivedLines: 173,
    totalsMatch: true
  },
  {
    date: '2026-11-03',
    status: StatementStatus.PROCESSED,
    tradeCount: 149,
    revokedCount: 0,
    commissionUsd: 1192,
    source: StatementSource.ADMIN_UPLOAD,
    receivedLines: 149,
    totalsMatch: true
  },
  {
    date: '2026-11-02',
    status: StatementStatus.PROCESSED,
    tradeCount: 0,
    revokedCount: 0,
    commissionUsd: 0,
    source: StatementSource.HOLIDAY,
    receivedLines: 0,
    totalsMatch: true
  }
];

// Deterministic filler so each tenant shows a full 30-day window
function fillerSeed(offset: number, base: number): Seed {
  const tradeCount = base + ((offset * 7) % 40);
  const revokedCount = offset % 4 === 0 ? 1 : 0;
  return {
    date: dayOffset(offset),
    status: StatementStatus.PROCESSED,
    tradeCount,
    revokedCount,
    commissionUsd: tradeCount * COMMISSION_PER_TRADE,
    source: StatementSource.AUTO,
    receivedLines: tradeCount + revokedCount,
    totalsMatch: true
  };
}

function buildTenant(tenantCode: string, recent: Seed[], base: number): StatementRow[] {
  const filler = Array.from({ length: DAYS_PER_TENANT - recent.length }, (_, i) =>
    fillerSeed(recent.length + i, base)
  );
  return [...recent, ...filler].map((seed) => ({
    ...seed,
    id: `${tenantCode}:${seed.date}`,
    tenantCode,
    pulledAt: seed.source === StatementSource.AUTO ? pulledAt(seed.date) : undefined,
    rejected: seed.rejected ?? []
  }));
}

export const MOCK_STATEMENTS: StatementRow[] = [
  ...buildTenant('exness', EXNESS_RECENT, 140),
  ...buildTenant('sanb', [], 30)
];
