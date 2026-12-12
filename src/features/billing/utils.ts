import type { PlanDto, SubscriptionDto } from '@/features/subscriptions/api/types';
import { InvoiceDto, InvoiceLineKind, MrrSegmentDto, PaymentOutcome } from './api/types';

const DAY_MS = 86_400_000;

export const round2 = (n: number): number => Math.round(n * 100) / 100;

// Negotiated price wins over the plan list price
export const monthlyPriceOf = (sub: SubscriptionDto, plan: PlanDto): number =>
  sub.customPriceUsd ?? plan.monthlyPriceUsd;

export const invoiceTotal = (invoice: InvoiceDto): number =>
  round2(invoice.lines.reduce((acc, l) => acc + l.amountUsd, 0));

export const linesTotal = (invoice: InvoiceDto, kind: InvoiceLineKind): number =>
  round2(invoice.lines.filter((l) => l.kind === kind).reduce((acc, l) => acc + l.amountUsd, 0));

export const amountPaid = (invoice: InvoiceDto): number =>
  round2(
    invoice.payments
      .filter((p) => p.outcome === PaymentOutcome.SUCCEEDED)
      .reduce((acc, p) => acc + p.amountUsd, 0)
  );

// Monthly recurring revenue of paid segments live on the given day
export function mrrAt(segments: MrrSegmentDto[], isoDate: string): number {
  return round2(
    segments
      .filter((s) => s.from <= isoDate && (!s.to || isoDate < s.to))
      .reduce((acc, s) => acc + s.monthlyUsd, 0)
  );
}

const toUtc = (iso: string): number => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);

export const daysBetween = (fromIso: string, toIso: string): number =>
  Math.round((toUtc(toIso) - toUtc(fromIso)) / DAY_MS);

export const addDays = (iso: string, days: number): string =>
  new Date(toUtc(iso) + days * DAY_MS).toISOString().slice(0, 10);

// Last calendar day of a YYYY-MM month
export function monthEnd(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

// ISO dates are formatted by splitting to avoid timezone shifts
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export const formatDayMonth = (iso: string): string => formatDate(iso).slice(0, 5);

// 2026-11 → "T11/2026"
export function monthLabel(month: string, withYear = true): string {
  const [y, m] = month.split('-');
  return withYear ? `T${Number(m)}/${y}` : `T${Number(m)}`;
}

export const pctChange = (current: number, previous: number): number =>
  previous ? ((current - previous) / previous) * 100 : 0;
