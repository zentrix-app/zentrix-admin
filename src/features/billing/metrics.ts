import { SubscriptionStatus, type SubscriptionDto } from '@/features/subscriptions/api/types';
import { monthLabel, reportMonth } from '@/lib/report-day';
import { InvoiceStatus, type BillingOverviewDto, type InvoiceDto } from './api/types';
import { measuredAt, mrrAt, pctChange, round2, sum } from './utils';

export interface MrrPoint {
  month: string;
  label: string;
  subscriptionUsd: number;
  revenueShareUsd: number;
  totalUsd: number;
  // Current month, still accruing revenue share
  partial: boolean;
}

export interface BillingMetrics {
  series: MrrPoint[];
  mrrUsd: number;
  subscriptionMrrUsd: number;
  revenueShareUsd: number;
  // Absent when the previous month had no revenue
  mrrDeltaPct?: number;
  prevLabel: string;
  payingCount: number;
  pastDueCount: number;
  overdueInvoices: InvoiceDto[];
  overdueUsd: number;
}

export type IsVisible = (tenantCode: string) => boolean;

interface MetricsInput {
  overview: BillingOverviewDto;
  invoices: InvoiceDto[];
  subscriptions: SubscriptionDto[];
  isVisible: IsVisible;
}

const PAYING = new Set([SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE]);

// Monthly MRR points, the same way the backend sums them, so a single tenant can be charted
export function buildSeries(
  overview: BillingOverviewDto,
  isVisible: IsVisible,
  months: string[] = overview.months
): MrrPoint[] {
  const segments = overview.segments.filter((s) => isVisible(s.tenantCode));
  const shares = overview.revenueShare.filter((r) => isVisible(r.tenantCode));
  return months.map((month) => {
    const subscriptionUsd = mrrAt(segments, measuredAt(month, overview.asOf));
    const revenueShareUsd = sum(shares.filter((r) => r.month === month).map((r) => r.amountUsd));
    return {
      month,
      label: monthLabel(month, false),
      subscriptionUsd,
      revenueShareUsd,
      totalUsd: round2(subscriptionUsd + revenueShareUsd),
      partial: month === reportMonth(overview.asOf)
    };
  });
}

// Money came in during the charted months, or is still owed; before that every figure is zero
export const hasRevenue = ({ series, overdueUsd }: BillingMetrics): boolean =>
  overdueUsd > 0 || series.some((point) => point.totalUsd > 0);

export function buildBillingMetrics(input: MetricsInput): BillingMetrics {
  const { overview, invoices, subscriptions, isVisible } = input;
  const series = buildSeries(overview, isVisible);
  const current = series.at(-1);
  const prev = series.at(-2);
  const subs = subscriptions.filter((s) => isVisible(s.tenantCode));
  const overdueInvoices = invoices.filter(
    (i) => i.status === InvoiceStatus.OVERDUE && isVisible(i.tenantCode)
  );
  const mrrUsd = current?.totalUsd ?? 0;
  return {
    series,
    mrrUsd,
    subscriptionMrrUsd: current?.subscriptionUsd ?? 0,
    revenueShareUsd: current?.revenueShareUsd ?? 0,
    mrrDeltaPct: pctChange(mrrUsd, prev?.totalUsd ?? 0),
    prevLabel: prev?.label ?? '',
    payingCount: subs.filter((s) => PAYING.has(s.status)).length,
    pastDueCount: subs.filter((s) => s.status === SubscriptionStatus.PAST_DUE).length,
    overdueInvoices,
    overdueUsd: sum(overdueInvoices.map((i) => i.outstandingUsd))
  };
}
