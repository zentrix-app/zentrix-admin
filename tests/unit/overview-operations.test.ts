import { describe, expect, it } from 'bun:test';
import type { AnalyticsTenant } from '@/features/analytics/api/types';
import { toDataset } from '@/features/analytics/api/dataset';
import { Dim, Kpi } from '@/features/analytics/api/types';
import { resolveRange, MetricsRange } from '@/features/analytics/lib/range';
import { DIM_META } from '@/features/dashboard/constants';
import { computeGoals, countStatementDays, GoalStatus } from '@/features/dashboard/goals';
import type { OverviewModel } from '@/features/dashboard/hooks/use-overview-data';
import { memberKyc } from '@/features/kyc/api/queries';
import { KycStatus, type KycRowDto } from '@/features/kyc/api/types';
import { attentionSummary } from '@/features/notices/use-attention';
import { memberHistory } from '@/features/withdrawals/lib/member-history';
import { WithdrawalTab, type WithdrawalView } from '@/features/withdrawals/types';
import type { AdminAnalyticsRaw } from '@/lib/services/admin.types';

const DAYS = ['2026-12-01', '2026-12-02', '2026-12-03'];
const OK = 'PROCESSED';

const sender = (code: string, statements: Record<string, string>): AnalyticsTenant => ({
  code,
  name: code,
  initial: code[0],
  markTone: 1,
  statements
});

describe('statement goal', () => {
  const full = sender('a', { '2026-12-01': OK, '2026-12-02': OK, '2026-12-03': OK });

  it('is not failed by a tenant that never sent a statement', () => {
    expect(countStatementDays([full, sender('new', {})], DAYS)).toEqual({ due: 3, done: 3 });
  });

  it('expects a tenant only from its first statement on, then every day', () => {
    const late = sender('late', { '2026-12-02': OK });
    expect(countStatementDays([full, late], DAYS)).toEqual({ due: 3, done: 2 });
  });

  it('fails a day that was only partly processed', () => {
    const partial = sender('p', { '2026-12-01': 'PARTIAL', '2026-12-02': OK, '2026-12-03': OK });
    expect(countStatementDays([full, partial], DAYS)).toEqual({ due: 3, done: 2 });
  });
});

const raw = (over: Partial<AdminAnalyticsRaw> = {}): AdminAnalyticsRaw => ({
  from: '2026-11-01T00:00:00+07:00',
  to: '2026-12-27T00:00:00+07:00',
  time_zone: 'Asia/Ho_Chi_Minh',
  large_withdrawal_usdt: 1000,
  tenants: [
    { code: 'a', name: 'A' },
    { code: 'off', name: 'Off' }
  ],
  agents: [],
  commission: [],
  trades: [],
  new_members: [],
  member_totals: [],
  withdrawals: [],
  statements: [],
  ...over
});

function goalsOf(data: AdminAnalyticsRaw, active?: ReadonlySet<string>) {
  const ds = toDataset(data);
  const win = resolveRange(ds.days, ds.asOf, { range: MetricsRange.DAYS_7 });
  const model: OverviewModel = {
    ds,
    win,
    query: { filters: {}, scope: 'all' },
    cur: { start: win.start, end: win.end },
    prev: { start: win.prevStart, end: win.start },
    kpi: Kpi.COMMISSION
  };
  return new Map(computeGoals(model, active).map((g) => [g.key, g]));
}

describe('operating goals', () => {
  it('are not missed when there is nothing to measure', () => {
    const statuses = [...goalsOf(raw()).values()].map((g) => g.status);
    expect(statuses).toEqual(Array.from({ length: 4 }, () => GoalStatus.NO_DATA));
  });

  it('still report a real miss', () => {
    const wd = { d: '2026-12-26', t: 'a', r: 'F2', a: '', large: false, amount: '10' };
    const goals = goalsOf(raw({ withdrawals: [{ ...wd, n: 2, confirmed: 2, fast: 0 }] }));
    expect(goals.get('fast-wd')).toMatchObject({ status: GoalStatus.MISSED, value: '0.0%' });
  });

  it('report clawbacks that ate the whole commission', () => {
    const keys = { d: '2026-12-26', t: 'a', r: 'F2', a: '', s: 'XAUUSD', k: 'STD' };
    const goals = goalsOf(raw({ commission: [{ ...keys, commission: '0', clawback: '12' }] }));
    expect(goals.get('clawback')).toMatchObject({ status: GoalStatus.MISSED, value: '> 100%' });
  });

  it('leave suspended tenants out of the statement goal', () => {
    const days = ['20', '21', '22', '23', '24', '25', '26'].map((d) => `2026-12-${d}`);
    const statements = [
      ...days.map((date) => ({ t: 'a', date, status: OK })),
      { t: 'off', date: '2026-12-01', status: OK }
    ];
    expect(goalsOf(raw({ statements }), new Set(['a'])).get('statements')?.status).toBe(
      GoalStatus.MET
    );
    expect(goalsOf(raw({ statements }), new Set(['a', 'off'])).get('statements')?.status).toBe(
      GoalStatus.MISSED
    );
  });
});

describe('attention summary', () => {
  it('counts work and warnings apart', () => {
    expect(attentionSummary([3, 0], 1)).toBe('3 việc cần xử lý · 1 cảnh báo');
    expect(attentionSummary([0], 2)).toBe('2 cảnh báo');
  });

  it('never calls a failed or pending count "nothing to do"', () => {
    expect(attentionSummary([0, null], 0)).toBe('Không đọc được số việc cần xử lý');
    expect(attentionSummary([0, undefined], 0)).toBe('Đang đếm việc cần xử lý');
    expect(attentionSummary([0, 0], 0)).toBe('Không có việc cần xử lý');
  });
});

it('links an agent row to that agent', () => {
  expect(DIM_META[Dim.AGENT].href?.('f1-id')).toBe('/agents?agent=f1-id');
});

describe('member history before an approval', () => {
  const at = (iso: string) => new Date(iso);
  const row = (id: string, over: Partial<WithdrawalView> = {}) =>
    ({
      id,
      user: { id: 'm1' },
      tab: WithdrawalTab.SUCCESS,
      amount: 40,
      address: '0xAA',
      createdAt: at('2026-12-26T12:00:00Z'),
      ...over
    }) as WithdrawalView;
  const view = row('now', {
    tab: WithdrawalTab.APPROVAL,
    amount: 80,
    createdAt: at('2026-12-27T10:00:00Z')
  });

  it('adds up the 24 hours the way the backend does', () => {
    const rows = [
      view,
      row('counted'),
      row('edge', { createdAt: at('2026-12-26T10:00:00Z') }),
      row('too-old', { createdAt: at('2026-12-26T09:59:59Z') }),
      row('later', { createdAt: at('2026-12-27T10:00:01Z') }),
      row('refunded', { tab: WithdrawalTab.FAILED }),
      row('approved', { approvedAt: at('2026-12-26T13:00:00Z') }),
      row('someone-else', { user: { id: 'm2' } as WithdrawalView['user'] })
    ];
    expect(memberHistory(view, rows)).toMatchObject({ windowAmount: 160, windowCount: 3 });
  });

  it('knows an address that was paid before, whatever its letter case', () => {
    const rows = [view, row('same', { address: '0xaa' }), row('other', { address: '0xbb' })];
    expect(memberHistory(view, rows)).toMatchObject({ paidCount: 2, paidToAddress: 1 });
    expect(memberHistory(view, [view])).toMatchObject({ paidCount: 0, paidToAddress: 0 });
  });
});

describe('member verification', () => {
  const profile = { tenantUserId: 'm1', status: KycStatus.APPROVED } as KycRowDto;

  it('claims nothing was submitted only when the whole list was read', () => {
    expect(memberKyc({ items: [profile], total: 1 }, 'm1')).toEqual({
      submitted: true,
      status: KycStatus.APPROVED
    });
    expect(memberKyc({ items: [profile], total: 1 }, 'm2')).toEqual({ submitted: false });
    expect(memberKyc({ items: [profile], total: 9 }, 'm2')).toEqual({ submitted: undefined });
  });
});
