import { describe, expect, it } from 'bun:test';
import { toAgent } from '@/features/agents/api/mapper';
import { toDataset } from '@/features/analytics/api/dataset';
import {
  CommissionKind,
  Dim,
  GoalFact,
  Measure,
  Tier,
  WdSize
} from '@/features/analytics/api/types';
import { breakdown, goalTotal, totalOf } from '@/features/analytics/lib/engine';
import type { AnalyticsQuery } from '@/features/analytics/lib/filters';
import { toMember } from '@/features/members/api/mapper';
import { MemberLevel, MemberStatus } from '@/features/members/api/types';
import { memberStates, uplineLabel } from '@/features/members/constants';
import { statementSourceOf } from '@/features/statements/api/mapper';
import { StatementSource } from '@/features/statements/types';
import { toBrokerTree } from '@/features/tenants/api/broker-tree';
import { statementStatusOf, toTenant } from '@/features/tenants/api/mapper';
import {
  HealthLevel,
  StatementStatus,
  TenantSetupGap,
  TenantStatus
} from '@/features/tenants/api/types';
import { reportDay, reportDaysAgo } from '@/lib/report-day';
import type { Page } from '@/lib/services/base.service';
import { fetchAll, isTruncated } from '@/lib/services/fetch-all';
import { toWithdrawalView } from '@/features/withdrawals/api/mapper';
import { ChainState, UserTier, WithdrawalTab } from '@/features/withdrawals/types';
import type {
  AdminAgentRaw,
  AdminAnalyticsRaw,
  AdminMemberRaw,
  AdminTenantRaw,
  AdminWithdrawalRaw
} from '@/lib/services/admin.types';

const NOW = Date.parse('2026-12-21T10:00:00Z');
const HOUR = 3_600_000;

const tenantRaw = (over: Partial<AdminTenantRaw> = {}): AdminTenantRaw => ({
  id: '00000000-0000-0000-0000-000000005101',
  code: 'sim',
  name: 'Sim Broker',
  status: 'ACTIVE',
  billing_email: '',
  created_at: '2026-12-01T00:00:00Z',
  sso_configured: true,
  members: { f0: 1, f1: 1, f2: 2, total: 4, unlinked: 1 },
  trading_accounts: 5,
  unowned_accounts: 2,
  partner_clients: 3,
  f0_names: ['Nguyễn Văn Minh'],
  f0: {
    tenant_user_id: 'f0-id',
    client_id: 'sim-minh',
    name: 'Nguyễn Văn Minh',
    email: 'minh@example.test',
    since: '2026-12-02T00:00:00Z'
  },
  last_trade_received_at: new Date(NOW - HOUR).toISOString(),
  last_statement: {
    date: '2026-12-20',
    status: 'PROCESSED',
    source: 'PULL',
    received_at: '2026-12-21T02:00:00Z'
  },
  window: {
    days: 30,
    trades: 77,
    lots: '12.5',
    rebate_usd: '100',
    clawback_usd: '2.2',
    commission_usd: '40',
    month_commission_usd: '38.5'
  },
  withdrawals_in_review: 1,
  withdrawals_pending_approval: 3,
  withdrawals_in_progress: 2,
  withdrawals_in_progress_amount: '150.25',
  ...over
});

describe('tenant mapper', () => {
  it('maps a configured tenant with real signals', () => {
    const t = toTenant(tenantRaw(), NOW);
    expect(t.status).toBe(TenantStatus.ACTIVE);
    expect(t.brokerCode).toBe('sim');
    expect(t.monthCommissionUsd).toBe(38.5);
    expect(t.runningWithdrawalUsdt).toBe(150.25);
    expect(t.pendingApprovalCount).toBe(3);
    expect(t.webhook.level).toBe(HealthLevel.OK);
    expect(t.statement.level).toBe(HealthLevel.OK);
    expect(t.f0?.initials).toBe('MN');
  });

  it('flags missing SSO and F0 as setup gaps and stale webhooks as down', () => {
    const t = toTenant(
      tenantRaw({
        sso_configured: false,
        f0: null,
        last_trade_received_at: new Date(NOW - 72 * HOUR).toISOString()
      }),
      NOW
    );
    expect(t.status).toBe(TenantStatus.SETUP);
    expect(t.setupGaps).toEqual([TenantSetupGap.SSO, TenantSetupGap.F0]);
    expect(t.webhook.level).toBe(HealthLevel.DOWN);
    expect(t.sso.level).toBe(HealthLevel.DOWN);
  });

  it('counts only what members lost as recalled, not the part Zentrix gave back', () => {
    const { window } = tenantRaw();
    const shares = { f0_usd: '12', f1_usd: '16.8', f2_usd: '11.2' };
    const commission = (recalled?: string) =>
      toTenant(tenantRaw({ window: { ...window, shares, commission_recalled_usd: recalled } }), NOW)
        .commission30d;
    expect(commission('2')).toMatchObject({ net: '40', gross: '42', recalled: '2' });
    expect(commission()).toMatchObject({ gross: '100', recalled: '2.2' });
  });

  it('treats suspended tenants as paused', () => {
    expect(toTenant(tenantRaw({ status: 'SUSPENDED' }), NOW).status).toBe(TenantStatus.PAUSED);
  });

  it('tells a new tenant from one that was paused', () => {
    const untouched = {
      status: 'SUSPENDED',
      f0: null,
      last_trade_received_at: null,
      members: { ...tenantRaw().members, total: 0 }
    };
    const statusOf = (over: Partial<AdminTenantRaw>) =>
      toTenant(tenantRaw({ ...untouched, ...over }), NOW).status;
    expect(statusOf({})).toBe(TenantStatus.SETUP);
    expect(statusOf({ members: { ...untouched.members, total: 1 } })).toBe(TenantStatus.PAUSED);
    expect(statusOf({ last_trade_received_at: '2026-12-01T00:00:00Z' })).toBe(TenantStatus.PAUSED);
    expect(statusOf({ status: 'DISABLED' })).toBe(TenantStatus.PAUSED);
  });
});

describe('broker tree mapper', () => {
  const problem = { client_id: 'exn-x', tier: 'F2', parent_client_id: 'exn-y' };

  it('keeps "never reported" apart and accepts a missing problem list', () => {
    const tree = toBrokerTree({
      last_reported_at: null,
      clients_total: 0,
      in_tree: 0,
      not_signed_in: 0,
      problems: null
    });
    expect([tree.lastReportedAt, tree.problems]).toEqual([undefined, []]);
  });

  it('names the parent in the reason and shows a code it does not know', () => {
    const [known, unknown] = toBrokerTree({
      last_reported_at: '2026-12-26T09:00:00Z',
      clients_total: 2,
      in_tree: 0,
      not_signed_in: 0,
      problems: [
        { ...problem, problem: 'parent_not_f1' },
        { ...problem, problem: 'cycle' }
      ]
    }).problems;
    expect(known.reason).toContain('exn-y không phải F1');
    expect(unknown.reason).toContain('cycle');
  });
});

describe('member mapper', () => {
  const memberRaw = (over: Partial<AdminMemberRaw> = {}): AdminMemberRaw =>
    ({
      tenant_user_id: 'u1',
      tenant_id: 't1',
      tenant_code: 'sim',
      name: 'Bùi Thanh An',
      email: 'an@example.test',
      role: 'F2',
      parent_tenant_user_id: 'f1',
      parent_name: 'Trần Thị Lan',
      accounts: ['51200001'],
      trades: 3,
      lots: '1.5',
      month_lots: '0.5',
      commission_usd: '4',
      available_balance: '4',
      pending_balance: '0',
      held_balance: '0',
      total_withdrawn: '0',
      last_trade_at: null,
      linked_at: '2026-12-03T00:00:00Z',
      created_at: '2026-12-01T00:00:00Z',
      ...over
    }) as AdminMemberRaw;

  it('derives status from links and balance', () => {
    expect(toMember(memberRaw()).status).toBe(MemberStatus.ACTIVE);
    expect(toMember(memberRaw({ parent_tenant_user_id: null })).status).toBe(MemberStatus.UNLINKED);
    expect(toMember(memberRaw({ available_balance: '-1.2' })).status).toBe(
      MemberStatus.NEGATIVE_BALANCE
    );
    const upline = (over: Partial<AdminMemberRaw>, f0Ids?: Set<string>) =>
      uplineLabel(toMember(memberRaw({ role: 'F2', parent_name: 'Bình', ...over }), f0Ids));
    expect(upline({ parent_tenant_user_id: null, parent_name: null })).toContain('Chưa thuộc ai');
    expect(upline({ parent_tenant_user_id: 'f0' }, new Set(['f0']))).toBe(
      'Không có đại lý · F0 Bình'
    );
    expect(upline({ parent_tenant_user_id: 'f1' }, new Set(['f0']))).toBe('Bình');
    expect(toMember(memberRaw()).joinedAt).toBe('2026-12-03');
  });

  it('marks members who never signed in and hides their placeholder email', () => {
    const labels = (over: Partial<AdminMemberRaw>) =>
      memberStates(toMember(memberRaw(over))).map((s) => s.label);
    expect(labels({ signed_in: false })).toEqual(['Chưa đăng nhập']);
    expect(labels({ signed_in: false, parent_tenant_user_id: null })).toEqual([
      'Chưa liên kết',
      'Chưa đăng nhập'
    ]);
    // An older backend does not report it
    expect(labels({})).toEqual(['Hoạt động']);
    const email = 'client.u1@unclaimed.invalid';
    expect(toMember(memberRaw({ signed_in: false, email })).email).toBeUndefined();
  });

  it('takes recalls out of the commission without rounding', () => {
    const { commission } = toMember(
      memberRaw({
        commission_usd: '0.300003',
        commission_recalled_usd: '0.1'
      })
    );
    expect(commission).toEqual({
      net: '0.300003',
      recalled: '0.1',
      gross: '0.400003'
    });
  });

  it('marks frozen wallets and accepts members without a wallet', () => {
    const frozen = toMember(memberRaw({ wallet_status: 'FROZEN', frozen_reason: 'nghi gian lận' }));
    expect([frozen.walletFrozen, frozen.frozenReason]).toEqual([true, 'nghi gian lận']);
    const none = toMember(memberRaw({ wallet_status: null, frozen_reason: null }));
    expect([none.walletFrozen, none.frozenReason]).toEqual([false, undefined]);
  });

  it('dates members in Vietnam time and tolerates unknown roles', () => {
    // 20:00 UTC on the 2nd is already the 3rd in Ho Chi Minh City
    const late = toMember(
      memberRaw({ linked_at: '2026-12-02T20:00:00Z', last_trade_at: '2026-12-20T18:30:00Z' })
    );
    expect(late.joinedAt).toBe('2026-12-03');
    expect(late.lastTradeAt).toBe('2026-12-21');
    expect(toMember(memberRaw({ role: 'IB' })).level).toBe(MemberLevel.F2);
  });
});

describe('statement mappers', () => {
  it('normalizes wire status and source', () => {
    expect(statementStatusOf('PROCESSED')).toBe(StatementStatus.PROCESSED);
    expect(statementStatusOf('QUEUED')).toBe(StatementStatus.PENDING);
    expect(statementSourceOf('UPLOAD')).toBe(StatementSource.ADMIN_UPLOAD);
    expect(statementSourceOf('PULL')).toBe(StatementSource.AUTO);
  });
});

describe('fetchAll', () => {
  const page = (n: number, ids: string[]): Page<{ id: string }> => ({
    items: ids.map((id) => ({ id })),
    total: 3,
    page: n,
    pageSize: 2,
    totalPages: 2
  });

  it('drops rows that shift onto the next page and reports the backend total', async () => {
    // A new row arrived between the two requests, pushing b onto page 2 as well
    const all = await fetchAll(
      (n) => Promise.resolve(n === 1 ? page(1, ['a', 'b']) : page(2, ['b', 'c'])),
      (r) => r.id
    );
    expect(all.items.map((r) => r.id)).toEqual(['a', 'b', 'c']);
    expect(isTruncated(all)).toBe(false);
    expect(isTruncated({ items: [{ id: 'a' }], total: 5 })).toBe(true);
  });
});

describe('report day', () => {
  it('counts days in Vietnam time', () => {
    const now = new Date('2026-12-21T18:00:00Z');
    expect(reportDay(now)).toBe('2026-12-22');
    expect(reportDaysAgo(6, now)).toBe('2026-12-16');
  });
});

describe('agent mapper', () => {
  const agentRaw = (over: Partial<AdminAgentRaw> = {}): AdminAgentRaw => ({
    tenant_user_id: 'f1',
    tenant_id: 't1',
    tenant_code: 'sim',
    name: 'Trần Thị Lan',
    email: 'lan@example.test',
    joined_at: '2026-12-02T00:00:00Z',
    traders: 2,
    active_traders: 1,
    trades: 10,
    lots: '3',
    rebate_usd: '100',
    clawback_usd: '5',
    commission_usd: '30',
    prev_commission_usd: '20',
    r1: '70',
    r2: null,
    trend: ['1', '2'],
    top_traders: [{ tenant_user_id: 'u1', name: 'An', commission_usd: '4' }],
    ...over
  });

  it('computes change and clawback share', () => {
    const a = toAgent(agentRaw());
    expect(a.changePct).toBe(50);
    expect(a.clawbackPct).toBe(5);
    // 100 for the branch's trades less 5 recalled; the F1's own 30 is a part of it
    expect([a.commissionUsd, a.branchUsd]).toEqual([30, 95]);
    expect(a.r1Pct).toBe(70);
    expect(a.r2Pct).toBeNull();
    expect(a.trend).toEqual([1, 2]);
  });

  it('has no change figure when the previous period was empty', () => {
    expect(toAgent(agentRaw({ prev_commission_usd: '0' })).changePct).toBeNull();
    expect(toAgent(agentRaw({ prev_commission_usd: '0', commission_usd: '0' })).changePct).toBe(0);
  });
});

describe('analytics engine over facts', () => {
  const raw: AdminAnalyticsRaw = {
    from: '2026-12-18T17:00:00Z',
    to: '2026-12-21T10:00:00Z',
    time_zone: 'Asia/Ho_Chi_Minh',
    large_withdrawal_usdt: 1000,
    tenants: [{ code: 'sim', name: 'Sim Broker' }],
    agents: [{ id: 'f1', tenant: 'sim', name: 'Trần Thị Lan', joined_at: '2026-12-02T00:00:00Z' }],
    commission: [
      {
        d: '2026-12-19',
        t: 'sim',
        r: 'F1',
        a: 'f1',
        s: 'XAUUSD',
        k: 'STANDARD',
        commission: '10',
        clawback: '0'
      },
      {
        d: '2026-12-20',
        t: 'sim',
        r: 'F0',
        a: '',
        s: 'EURUSD',
        k: 'PRO',
        commission: '5',
        clawback: '1.5'
      }
    ],
    trades: [
      {
        d: '2026-12-19',
        t: 'sim',
        r: 'F2',
        a: 'f1',
        s: 'XAUUSD',
        k: 'STANDARD',
        lots: '1.25',
        trades: 3
      },
      { d: '2026-12-21', t: 'sim', r: 'NONE', a: '', s: 'EURUSD', k: 'PRO', lots: '0.5', trades: 1 }
    ],
    new_members: [{ d: '2026-12-20', t: 'sim', r: 'F2', a: 'f1', n: 2 }],
    member_totals: [
      { t: 'sim', r: 'F2', a: 'f1', n: 3, linked: 3 },
      { t: 'sim', r: 'F2', a: '', n: 1, linked: 0 }
    ],
    withdrawals: [
      {
        d: '2026-12-20',
        t: 'sim',
        r: 'F1',
        a: 'f1',
        large: false,
        n: 2,
        amount: '300',
        confirmed: 2,
        fast: 1
      },
      {
        d: '2026-12-21',
        t: 'sim',
        r: 'F0',
        a: '',
        large: true,
        n: 1,
        amount: '5000',
        confirmed: 1,
        fast: 1
      }
    ],
    statements: [{ t: 'sim', date: '2026-12-20', status: 'PARTIAL' }]
  };
  const ds = toDataset(raw);
  const all = { start: 0, end: ds.days.length };
  const q = (filters = {}) => ({ filters, scope: 'all' });

  it('builds VN calendar days and options from the data', () => {
    expect(ds.days).toEqual(['2026-12-19', '2026-12-20', '2026-12-21']);
    expect(ds.asOf).toBe('2026-12-21');
    expect(ds.options[Dim.SYMBOL].map((o) => o.id)).toEqual(['EURUSD', 'XAUUSD']);
    expect(ds.options[Dim.ACCOUNT].map((o) => o.id)).toEqual(['PRO', 'STANDARD']);
    expect(ds.tenants[0].statements['2026-12-20']).toBe('PARTIAL');
  });

  it('subtracts clawbacks when both commission kinds are selected', () => {
    const kinds = (...ids: CommissionKind[]) => q({ [Dim.KIND]: ids });
    const total = (query: AnalyticsQuery) => totalOf(ds, query, Measure.COMMISSION, all);
    expect(total(kinds(CommissionKind.PROCESSED, CommissionKind.CLAWBACK))).toBe(13.5);
    expect(total(kinds(CommissionKind.PROCESSED))).toBe(15);
    expect(total(kinds(CommissionKind.CLAWBACK))).toBe(1.5);
  });

  it('sums facts exactly under filters', () => {
    // Net of the 1.5 recalled
    expect(totalOf(ds, q(), Measure.COMMISSION, all)).toBe(13.5);
    expect(totalOf(ds, q({ [Dim.KIND]: [CommissionKind.CLAWBACK] }), Measure.COMMISSION, all)).toBe(
      1.5
    );
    expect(totalOf(ds, q({ [Dim.SYMBOL]: ['XAUUSD'] }), Measure.LOT, all)).toBe(1.25);
    expect(totalOf(ds, q({ [Dim.AGENT]: ['f1'] }), Measure.COMMISSION, all)).toBe(10);
    expect(totalOf(ds, q({ [Dim.TIER]: [Tier.NONE] }), Measure.TRADES, all)).toBe(1);
    expect(totalOf(ds, q({ [Dim.WD_SIZE]: [WdSize.LARGE] }), Measure.WD_AMOUNT, all)).toBe(5000);
    // Size only splits withdrawals; commission ignores it
    expect(totalOf(ds, q({ [Dim.WD_SIZE]: [WdSize.LARGE] }), Measure.COMMISSION, all)).toBe(13.5);
    // Signups carry no symbol, so a symbol filter leaves none
    expect(totalOf(ds, q({ [Dim.SYMBOL]: ['XAUUSD'] }), Measure.NEW_MEMBERS, all)).toBe(0);
    expect(totalOf(ds, q(), Measure.MEMBER_TOTAL, { start: 0, end: 1 })).toBe(4);
  });

  it('respects the period and goal counters', () => {
    expect(totalOf(ds, q(), Measure.COMMISSION, { start: 1, end: 3 })).toBe(3.5);
    expect(goalTotal(ds, q(), GoalFact.WD_FAST, all)).toBe(2);
    expect(goalTotal(ds, q(), GoalFact.WD_CONFIRMED, all)).toBe(3);
    expect(goalTotal(ds, q(), GoalFact.LINKED, all)).toBe(3);
  });

  it('breaks down by tier with rows summing to the total', () => {
    const rows = breakdown(ds, q(), Dim.TIER, Measure.COMMISSION, all);
    expect(rows.map((r) => [r.option.id, r.value])).toEqual([
      ['F1', 10],
      ['F0', 3.5],
      ['F2', 0],
      ['NONE', 0]
    ]);
  });
});

describe('withdrawal mapper', () => {
  const wd: AdminWithdrawalRaw = {
    id: 'a1b2c3d4-0000-0000-0000-000000000000',
    tenant_id: 't1',
    tenant_code: 'sim',
    tenant_user_id: 'u1',
    user_name: 'Trần Thị Lan',
    user_email: 'lan@example.test',
    role: 'F1',
    amount: '100',
    fee: '1',
    receive_amount: '99',
    network: 'BSC',
    wallet_address: '0xabc',
    status: 'CONFIRMED',
    tx_hash: '0xhash',
    requested_at: '2026-12-20T01:00:00Z',
    broadcast_at: '2026-12-20T01:01:00Z',
    confirmed_block: 123,
    completed_at: '2026-12-20T01:03:00Z',
    failure_reason: null,
    reviewed_by: null,
    payout: null
  };

  it('uses the real user and payout fields', () => {
    const exact = toWithdrawalView(
      { ...wd, amount: '1234.123456', receive_amount: '1233.900001' },
      new Map()
    );
    expect([exact.amountText, exact.netAmountText]).toEqual(['1,234.123456', '1,233.900001']);
    const v = toWithdrawalView(wd, new Map());
    expect(v.user.name).toBe('Trần Thị Lan');
    expect(v.user.tier).toBe(UserTier.F1);
    expect(v.tab).toBe(WithdrawalTab.SUCCESS);
    expect(v.chain.state).toBe(ChainState.CONFIRMED);
    expect(v.chain.block).toBe(123);
    expect(v.netAmountText).toBe('99.00');
    expect(v.settleable).toBe(false);
  });
});
