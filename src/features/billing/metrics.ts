import { PlanDto, SubscriptionDto, SubscriptionStatus } from '@/features/subscriptions/api/types';
import { BillingOverviewDto, InvoiceDto, InvoiceStatus } from './api/types';
import { TRIAL_WINDOW_DAYS } from './constants';
import {
  amountPaid,
  daysBetween,
  invoiceTotal,
  monthEnd,
  monthLabel,
  monthlyPriceOf,
  mrrAt,
  pctChange,
  round2
} from './utils';

export interface MrrPoint {
  month: string;
  label: string;
  subscriptionUsd: number;
  revenueShareUsd: number;
  totalUsd: number;
  // Current month, still accruing revenue share
  partial: boolean;
}

export interface TrialEnding {
  subscription: SubscriptionDto;
  plan?: PlanDto;
  daysLeft: number;
  potentialMrrUsd: number;
}

export interface BillingMetrics {
  asOf: string;
  series: MrrPoint[];
  mrrUsd: number;
  subscriptionMrrUsd: number;
  revenueShareUsd: number;
  mrrDeltaPct: number;
  prevLabel: string;
  arrUsd: number;
  payingCount: number;
  pastDueCount: number;
  overdueInvoices: InvoiceDto[];
  overdueUsd: number;
  trialsEnding: TrialEnding[];
  // Subscription MRR per tenant code at the snapshot date
  tenantMrr: Record<string, number>;
}

interface MetricsInput {
  overview: BillingOverviewDto;
  invoices: InvoiceDto[];
  subscriptions: SubscriptionDto[];
  plans: PlanDto[];
  isVisible: (tenantCode: string) => boolean;
}

const PAYING = new Set([SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE]);
const sum = (values: number[]): number => round2(values.reduce((a, v) => a + v, 0));

// Monthly MRR points; months default to the snapshot's chart window
export function buildSeries(
  overview: BillingOverviewDto,
  isVisible: MetricsInput['isVisible'],
  months: string[] = overview.months
) {
  const segments = overview.segments.filter((s) => isVisible(s.tenantCode));
  const shares = overview.revenueShare.filter((r) => isVisible(r.tenantCode));
  return months.map((month): MrrPoint => {
    const end = monthEnd(month);
    const partial = end > overview.asOf;
    const subscriptionUsd = mrrAt(segments, partial ? overview.asOf : end);
    const revenueShareUsd = sum(shares.filter((r) => r.month === month).map((r) => r.amountUsd));
    return {
      month,
      label: monthLabel(month, false),
      subscriptionUsd,
      revenueShareUsd,
      totalUsd: round2(subscriptionUsd + revenueShareUsd),
      partial
    };
  });
}

export function buildBillingMetrics(input: MetricsInput): BillingMetrics {
  const { overview, invoices, subscriptions, plans, isVisible } = input;
  const { asOf } = overview;
  const series = buildSeries(overview, isVisible);
  const current = series[series.length - 1];
  const prev = series[series.length - 2];
  const planById = new Map(plans.map((p) => [p.id, p]));
  const subs = subscriptions.filter((s) => isVisible(s.tenantCode));
  const overdueInvoices = invoices.filter(
    (i) => i.status === InvoiceStatus.OVERDUE && isVisible(i.tenantCode)
  );

  const trialsEnding = subs.flatMap((subscription): TrialEnding[] => {
    if (subscription.status !== SubscriptionStatus.TRIALING || !subscription.trialEndsAt) return [];
    const daysLeft = daysBetween(asOf, subscription.trialEndsAt);
    if (daysLeft < 0 || daysLeft > TRIAL_WINDOW_DAYS) return [];
    const plan = planById.get(subscription.planId);
    const potentialMrrUsd = plan ? monthlyPriceOf(subscription, plan) : 0;
    return [{ subscription, plan, daysLeft, potentialMrrUsd }];
  });

  const tenantMrr = Object.fromEntries(
    subscriptions.map((s) => [
      s.tenantCode,
      mrrAt(
        overview.segments.filter((seg) => seg.tenantCode === s.tenantCode),
        asOf
      )
    ])
  );

  const mrrUsd = current?.totalUsd ?? 0;
  return {
    asOf,
    series,
    mrrUsd,
    subscriptionMrrUsd: current?.subscriptionUsd ?? 0,
    revenueShareUsd: current?.revenueShareUsd ?? 0,
    mrrDeltaPct: pctChange(mrrUsd, prev?.totalUsd ?? 0),
    prevLabel: prev?.label ?? '',
    arrUsd: round2(mrrUsd * 12),
    payingCount: subs.filter((s) => PAYING.has(s.status)).length,
    pastDueCount: subs.filter((s) => s.status === SubscriptionStatus.PAST_DUE).length,
    overdueInvoices,
    overdueUsd: sum(overdueInvoices.map((i) => invoiceTotal(i) - amountPaid(i))),
    trialsEnding,
    tenantMrr
  };
}
