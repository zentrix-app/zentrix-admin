import { describe, expect, it } from 'bun:test';
import { toInvoice, toOverview, toPaymentBody, toShareCheck } from '@/features/billing/api/mapper';
import { InvoiceStatus, PaymentMethodKind, type InvoiceDto } from '@/features/billing/api/types';
import { availableActions, InvoiceAction } from '@/features/billing/invoice-actions';
import { BillingKpi, buildBillingSeries } from '@/features/billing/kpi-series';
import { buildBillingMetrics, buildSeries, hasRevenue } from '@/features/billing/metrics';
import { paymentSchema, toPaymentInput } from '@/features/billing/payment-schema';
import { isFlagOn, toFeatureFlag } from '@/features/flags/api/mapper';
import { changedPlan, planToFormValues } from '@/features/plans/api/service';
import { planFormSchema } from '@/features/plans/schema';
import { formatUsd } from '@/features/plans/utils';
import { toPlan, toSubscription, toUsage } from '@/features/subscriptions/api/mapper';
import { subscriptionSchema, toSubscriptionBody } from '@/features/subscriptions/schema';
import { BillingCycle } from '@/features/subscriptions/api/types';
import { HealthLevel } from '@/features/tenants/api/types';
import { buildUsageRows } from '@/features/usage/utils';
import { formatLastDay, monthEndMs, monthLabel, shiftMonth } from '@/lib/report-day';

const all = () => true;

const invoiceRaw = {
  id: 'i1',
  number: 'INV-202611-000001',
  tenant_id: 't1',
  tenant_code: 'sana',
  period_start: '2026-10-31T17:00:00Z',
  period_end: '2026-11-30T17:00:00Z',
  status: 'OVERDUE',
  lines: [
    { kind: 'PLAN_FEE', description: 'Growth', amount_usd: '99.50', quantity: 1 },
    { kind: 'REVENUE_SHARE', description: '2%', amount_usd: '0.57', rate_pct: '2' }
  ],
  total_usd: '100.07',
  paid_usd: '40.00',
  outstanding_usd: '60.07',
  note: null,
  issued_at: '2026-11-01T00:00:00Z',
  due_at: '2026-11-15T00:00:00Z',
  payments: [
    {
      id: 'p1',
      amount_usd: '40.00',
      method: 'CARD',
      reference: 'r1',
      note: null,
      paid_at: '2026-12-02T00:00:00Z'
    }
  ]
};

// One tenant paying from 10 Oct to 1 Dec Vietnam time, another still open
const overview = toOverview({
  as_of: '2026-12-22',
  months: ['2026-10', '2026-11', '2026-12'],
  mrr: [],
  segments: [
    {
      tenant_id: 't1',
      tenant_code: 'sana',
      plan_id: 'p',
      monthly_usd: '99.50',
      from: '2026-10-10T00:00:00Z',
      to: '2026-11-30T17:00:00Z'
    },
    {
      tenant_id: 't2',
      tenant_code: 'sanb',
      plan_id: 'p',
      monthly_usd: '10.10',
      from: '2026-11-30T16:59:00Z',
      to: null
    }
  ],
  revenue_share: [
    {
      month: '2026-11',
      tenant_id: 't1',
      tenant_code: 'sana',
      rate_pct: '2',
      base_usd: '28.5',
      amount_usd: '0.57'
    }
  ]
});

describe('billing figures', () => {
  it('measures each month at its Vietnam-time end and the running month as open spans', () => {
    const totals = buildSeries(overview, all).map((p) => [p.totalUsd, p.partial]);
    expect(totals).toEqual([
      [99.5, false],
      [110.17, false],
      [10.1, true]
    ]);
    expect(buildSeries(overview, (c) => c === 'sanb').map((p) => p.totalUsd)).toEqual([
      0, 10.1, 10.1
    ]);
  });

  it('counts overdue money as it stood at each month end', () => {
    const invoices = [toInvoice(invoiceRaw), toInvoice({ ...invoiceRaw, id: 'v', status: 'VOID' })];
    const { single } = buildBillingSeries({ overview, invoices, isVisible: all }, overview.months);
    expect(single[BillingKpi.OVERDUE].map((p) => p.value)).toEqual([0, 100.07, 60.07]);
    expect(single[BillingKpi.PAYING].map((p) => p.value)).toEqual([1, 2, 1]);
  });

  it('hides the revenue cards only while nothing was earned and nothing is overdue', () => {
    const empty = { ...overview, segments: [], revenueShare: [] };
    const earned = (source: typeof overview, invoices: InvoiceDto[] = []) =>
      hasRevenue(
        buildBillingMetrics({ overview: source, invoices, subscriptions: [], isVisible: all })
      );
    expect(earned(empty)).toBe(false);
    // Sana stopped paying before the current month
    expect(earned({ ...overview, segments: overview.segments.slice(0, 1) })).toBe(true);
    expect(earned(empty, [toInvoice(invoiceRaw)])).toBe(true);
  });

  it('shows zeros and no growth when there is nothing yet', () => {
    const empty = {
      asOf: '2026-12-22',
      months: ['2026-11', '2026-12'],
      segments: [],
      revenueShare: []
    };
    const m = buildBillingMetrics({
      overview: empty,
      invoices: [],
      subscriptions: [],
      isVisible: all
    });
    expect([m.mrrUsd, m.payingCount, m.overdueUsd]).toEqual([0, 0, 0]);
    expect(m.mrrDeltaPct).toBeUndefined();
  });
});

describe('revenue share check', () => {
  it('reads the decimal strings and the mismatch flag', () => {
    const raw = {
      billed_base_usd: '28.5',
      current_base_usd: '-3.25',
      billed_amount_usd: '0.57',
      current_amount_usd: '0',
      mismatch: true
    };
    expect(toShareCheck(raw)).toEqual({
      billedBaseUsd: 28.5,
      currentBaseUsd: -3.25,
      billedAmountUsd: 0.57,
      currentAmountUsd: 0,
      mismatch: true
    });
  });
});

describe('invoice actions', () => {
  const withStatus = (status: InvoiceStatus, paid = false) => ({
    ...toInvoice(invoiceRaw),
    status,
    payments: paid ? toInvoice(invoiceRaw).payments : []
  });

  it('offers only what the backend accepts', () => {
    expect(availableActions(withStatus(InvoiceStatus.DRAFT))).toEqual([
      InvoiceAction.ISSUE,
      InvoiceAction.VOID
    ]);
    expect(availableActions(withStatus(InvoiceStatus.OVERDUE))).toEqual([
      InvoiceAction.RECORD_PAYMENT,
      InvoiceAction.VOID
    ]);
    expect(availableActions(withStatus(InvoiceStatus.SENT, true))).toEqual([
      InvoiceAction.RECORD_PAYMENT
    ]);
    expect(availableActions(withStatus(InvoiceStatus.PAID))).toEqual([]);
    expect(availableActions(withStatus(InvoiceStatus.VOID))).toEqual([]);
  });

  it('validates a payment against the outstanding amount', () => {
    const value = {
      amount: '60.07',
      method: PaymentMethodKind.BANK_TRANSFER,
      reference: 'FT1',
      note: '',
      paidDay: '2026-12-01'
    };
    const ok = (amount: string) => paymentSchema(60.07).safeParse({ ...value, amount }).success;
    expect(['60.07', '0.01', '60'].map(ok)).toEqual([true, true, true]);
    expect(['60.08', '0', '-1', '1.005', '1e1', ''].map(ok)).toEqual(Array(6).fill(false));
    const past = toPaymentInput('i1', value, new Date('2026-12-22T01:00:00Z'));
    expect(toPaymentBody(past)).toEqual({
      amount_usd: '60.07',
      method: PaymentMethodKind.BANK_TRANSFER,
      reference: 'FT1',
      paid_at: '2026-12-01T12:00:00+07:00'
    });
    const now = new Date('2026-12-01T01:00:00Z');
    expect(toPaymentInput('i1', value, now).paidAt).toBe(now.toISOString());
  });
});

describe('subscriptions and usage', () => {
  const raw = {
    id: 's1',
    tenant_id: 't1',
    tenant_code: 'sana',
    plan_id: 'gone',
    plan_name: 'Growth cũ',
    plan_tier: 'GROWTH',
    status: 'ACTIVE',
    cycle: 'MONTHLY',
    monthly_price_usd: '99.50',
    custom_price_usd: null,
    revenue_share_pct: '2',
    started_at: '2026-10-10T00:00:00Z',
    current_period_start: '2026-12-10T00:00:00Z',
    current_period_end: '2027-01-10T00:00:00Z',
    trial_ends_at: null,
    ended_at: null
  };
  const usageRaw = {
    tenant_id: 't1',
    tenant_code: 'sana',
    month: '2026-12',
    period_start: '2026-11-30T17:00:00Z',
    period_end: '2026-12-31T17:00:00Z',
    plan_id: 'gone',
    members: 90,
    trades: 5,
    payouts: 0,
    operators: 1,
    limits: { members: 100, trades: null, payouts: 10, operators: 1 }
  };

  it('keeps the price text exact and omits empty terms', () => {
    const value = {
      planId: 'p',
      cycle: BillingCycle.YEARLY,
      customPrice: '1290.50',
      trialEndDay: ''
    };
    expect(toSubscriptionBody(value)).toEqual({
      plan_id: 'p',
      cycle: BillingCycle.YEARLY,
      custom_price_usd: '1290.50'
    });
    const parsed = subscriptionSchema.safeParse({ ...value, customPrice: '1.999' });
    expect(parsed.success).toBe(false);
  });

  it('names an archived plan and rates the limits', () => {
    const [row] = buildUsageRows({
      usage: [toUsage(usageRaw)],
      subscriptions: [toSubscription(raw)],
      plans: [],
      tenants: []
    });
    expect(row.plan?.name).toBe('Growth cũ');
    expect(row.level).toBe(HealthLevel.DOWN);
  });

  it('does not rate a tenant without a plan', () => {
    const [row] = buildUsageRows({
      usage: [toUsage({ ...usageRaw, plan_id: null, limits: null })],
      subscriptions: [],
      plans: [],
      tenants: []
    });
    expect(row.plan).toBeUndefined();
    expect(row.level).toBe(HealthLevel.NONE);
  });

  it('accepts the plan values the backend accepts', () => {
    const limits = { MEMBERS: 0, TRADES: null, PAYOUTS: null, OPERATORS: null };
    const plan = { name: 'P', description: '', tier: 'STARTER', revenueSharePct: 0.07, limits };
    const ok = (monthlyPriceUsd: number) =>
      planFormSchema.safeParse({ ...plan, monthlyPriceUsd }).success;
    expect([19.99, 0.07, 1290.29, 0].map(ok)).toEqual([true, true, true, true]);
    expect([19.999, -1].map(ok)).toEqual([false, false]);
  });

  it('sends only the edited plan fields', () => {
    const limits = { members: 5, trades: null, payouts: null, operators: null };
    const plan = toPlan({
      id: 'p',
      tier: 'GROWTH',
      name: 'Growth',
      description: '',
      monthly_price_usd: '99.50',
      revenue_share_pct: '2',
      limits,
      features: null,
      is_public: true,
      tenant_count: 1
    });
    const values = planToFormValues(plan);
    expect(changedPlan(plan, values)).toEqual({});
    expect(changedPlan(plan, { ...values, name: 'Mới' })).toEqual({ name: 'Mới' });
    const capped = { ...values, limits: { ...values.limits, TRADES: 9 } };
    expect(changedPlan(plan, capped)).toEqual({ limits: { ...limits, trades: 9 } });
  });

  it('always prints cents', () => {
    expect(formatUsd(99.5)).toBe('$99.50');
    expect(formatUsd(1290)).toBe('$1,290.00');
  });
});

describe('feature flags', () => {
  it('lets global off win over a tenant override', () => {
    const raw = {
      key: 'withdrawals',
      name: 'Rút tiền',
      description: '',
      enabled: false,
      overrides: [
        { tenant_id: 't1', enabled: true },
        { tenant_id: 't2', enabled: false }
      ],
      updated_by: null,
      updated_by_email: null,
      updated_at: '2026-12-01T00:00:00Z'
    };
    expect(isFlagOn(toFeatureFlag(raw), 't1')).toBe(false);
    const on = toFeatureFlag({ ...raw, enabled: true });
    expect([isFlagOn(on, 't1'), isFlagOn(on, 't2'), isFlagOn(on, 't3')]).toEqual([
      true,
      false,
      true
    ]);
  });
});

describe('report months', () => {
  it('shifts over a year and ends months in Vietnam time', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(monthEndMs('2026-12')).toBe(Date.parse('2026-12-31T17:00:00Z'));
    expect(formatLastDay('2026-11-30T17:00:00Z')).toBe('30/11/2026');
    expect(monthLabel('2026-11')).toBe('T11/2026');
  });
});
