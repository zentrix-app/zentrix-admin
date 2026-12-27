import { ZRange } from '@/components/zentrix/range-select';
import { monthLabel, reportMonth } from '@/lib/report-day';
import { InvoiceStatus, type BillingOverviewDto, type InvoiceDto } from './api/types';
import { buildSeries, type IsVisible, type MrrPoint } from './metrics';
import { isLiveAt, measuredAt, sum } from './utils';

export enum BillingKpi {
  MRR = 'MRR',
  ARR = 'ARR',
  PAYING = 'PAYING',
  OVERDUE = 'OVERDUE'
}

// KPIs charted as one monthly series instead of the stacked MRR bars
export type SingleKpi = BillingKpi.PAYING | BillingKpi.OVERDUE;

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

interface SeriesInput {
  overview: BillingOverviewDto;
  invoices: InvoiceDto[];
  isVisible: IsVisible;
}

const paidBy = (invoice: InvoiceDto, at: number): number =>
  sum(invoice.payments.filter((p) => Date.parse(p.paidAt) <= at).map((p) => p.amountUsd));

const payingAt = ({ overview, isVisible }: SeriesInput, at: number): number =>
  new Set(
    overview.segments
      .filter((s) => isVisible(s.tenantCode) && isLiveAt(s, at))
      .map((s) => s.tenantCode)
  ).size;

// A void invoice keeps no void date, so it never counts
function overdueAt({ invoices, isVisible }: SeriesInput, at: number): number {
  return sum(
    invoices
      .filter(
        (i) =>
          isVisible(i.tenantCode) &&
          i.status !== InvoiceStatus.VOID &&
          !!i.dueAt &&
          Date.parse(i.dueAt) <= at
      )
      .map((i) => Math.max(0, i.totalUsd - paidBy(i, at)))
  );
}

// Overdue right now is what the backend says, not a date comparison in the browser
const overdueNow = ({ invoices, isVisible }: SeriesInput): number =>
  sum(
    invoices
      .filter((i) => isVisible(i.tenantCode) && i.status === InvoiceStatus.OVERDUE)
      .map((i) => i.outstandingUsd)
  );

export interface BillingSeries {
  mrr: MrrPoint[];
  single: Record<SingleKpi, KpiPoint[]>;
}

// MRR stack plus point-in-time monthly series for the range
export function buildBillingSeries(input: SeriesInput, months: string[]): BillingSeries {
  const { asOf } = input.overview;
  const pointsFor = (valueAt: (month: string, partial: boolean) => number): KpiPoint[] =>
    months.map((month) => {
      const partial = month === reportMonth(asOf);
      return { month, label: monthLabel(month, false), value: valueAt(month, partial), partial };
    });
  return {
    mrr: buildSeries(input.overview, input.isVisible, months),
    single: {
      [BillingKpi.PAYING]: pointsFor((month) => payingAt(input, measuredAt(month, asOf))),
      [BillingKpi.OVERDUE]: pointsFor((month, partial) =>
        partial ? overdueNow(input) : overdueAt(input, measuredAt(month, asOf))
      )
    }
  };
}
