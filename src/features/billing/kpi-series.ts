import { ZRange } from '@/components/zentrix/range-select';
import type { SubscriptionDto } from '@/features/subscriptions/api/types';
import { BillingOverviewDto, InvoiceDto, InvoiceStatus, PaymentOutcome } from './api/types';
import { buildSeries, type MrrPoint } from './metrics';
import { invoiceTotal, monthEnd, monthLabel, round2 } from './utils';

export enum BillingKpi {
  MRR = 'MRR',
  ARR = 'ARR',
  PAYING = 'PAYING',
  OVERDUE = 'OVERDUE',
  TRIALS = 'TRIALS'
}

// KPIs charted as one monthly series instead of the stacked MRR bars
export type SingleKpi = BillingKpi.PAYING | BillingKpi.OVERDUE | BillingKpi.TRIALS;

export interface KpiPoint {
  month: string;
  label: string;
  value: number;
  partial: boolean;
}

export const BILLING_RANGES = [ZRange.MONTHS_6, ZRange.MONTHS_12];

export const RANGE_MONTHS: Partial<Record<ZRange, number>> = {
  [ZRange.MONTHS_6]: 6,
  [ZRange.MONTHS_12]: 12
};

const NOT_BILLED = new Set([InvoiceStatus.DRAFT, InvoiceStatus.VOID]);

// Last `count` YYYY-MM months ending with the snapshot month
export function lastMonths(asOf: string, count: number): string[] {
  const [y, m] = asOf.split('-').map(Number);
  return Array.from({ length: count }, (_, i) =>
    new Date(Date.UTC(y, m - count + i, 1)).toISOString().slice(0, 7)
  );
}

interface SeriesInput {
  overview: BillingOverviewDto;
  invoices: InvoiceDto[];
  subscriptions: SubscriptionDto[];
  isVisible: (tenantCode: string) => boolean;
}

const paidBy = (invoice: InvoiceDto, day: string): number =>
  invoice.payments
    .filter((p) => p.outcome === PaymentOutcome.SUCCEEDED && p.at.slice(0, 10) <= day)
    .reduce((acc, p) => acc + p.amountUsd, 0);

type DayMetric = (input: SeriesInput, day: string) => number;

const DAY_METRIC: Record<SingleKpi, DayMetric> = {
  [BillingKpi.PAYING]: ({ overview, isVisible }, day) =>
    new Set(
      overview.segments
        .filter((s) => isVisible(s.tenantCode) && s.from <= day && (!s.to || day < s.to))
        .map((s) => s.tenantCode)
    ).size,
  [BillingKpi.OVERDUE]: ({ invoices, isVisible }, day) =>
    round2(
      invoices
        .filter((i) => isVisible(i.tenantCode) && !NOT_BILLED.has(i.status) && i.dueAt < day)
        .reduce((acc, i) => acc + Math.max(0, invoiceTotal(i) - paidBy(i, day)), 0)
    ),
  [BillingKpi.TRIALS]: ({ subscriptions, isVisible }, day) =>
    subscriptions.filter(
      (s) =>
        isVisible(s.tenantCode) && !!s.trialEndsAt && s.startedAt <= day && day <= s.trialEndsAt
    ).length
};

export interface BillingSeries {
  mrr: MrrPoint[];
  single: Record<SingleKpi, KpiPoint[]>;
}

// MRR stack plus point-in-time monthly series for the range
export function buildBillingSeries(input: SeriesInput, months: string[]): BillingSeries {
  const { asOf } = input.overview;
  const pointsFor = (kpi: SingleKpi): KpiPoint[] =>
    months.map((month) => {
      const end = monthEnd(month);
      const partial = end > asOf;
      const value = DAY_METRIC[kpi](input, partial ? asOf : end);
      return { month, label: monthLabel(month, false), value, partial };
    });
  return {
    mrr: buildSeries(input.overview, input.isVisible, months),
    single: {
      [BillingKpi.PAYING]: pointsFor(BillingKpi.PAYING),
      [BillingKpi.OVERDUE]: pointsFor(BillingKpi.OVERDUE),
      [BillingKpi.TRIALS]: pointsFor(BillingKpi.TRIALS)
    }
  };
}
