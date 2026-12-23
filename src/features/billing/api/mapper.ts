import { num } from '@/lib/identity';
import type {
  BillingOverviewRaw,
  GenerateInvoicesRaw,
  InvoiceLineRaw,
  InvoicePaymentRaw,
  InvoiceRaw,
  PaymentBody,
  RevenueShareCheckRaw
} from '@/lib/services/platform.types';
import {
  InvoiceLineKind,
  InvoiceStatus,
  PaymentMethodKind,
  type BillingOverviewDto,
  type GenerateResultDto,
  type InvoiceDto,
  type InvoiceLineDto,
  type PaymentDto,
  type PaymentInput,
  type RevenueShareCheckDto
} from './types';

const STATUSES = new Map<string, InvoiceStatus>(Object.values(InvoiceStatus).map((s) => [s, s]));

const optionalNum = (value?: string | number): number | undefined =>
  value === undefined || value === null ? undefined : num(value);

const toLine = (raw: InvoiceLineRaw): InvoiceLineDto => ({
  kind:
    raw.kind === InvoiceLineKind.REVENUE_SHARE
      ? InvoiceLineKind.REVENUE_SHARE
      : InvoiceLineKind.PLAN_FEE,
  description: raw.description,
  quantity: raw.quantity,
  unitAmountUsd: optionalNum(raw.unit_amount_usd),
  ratePct: optionalNum(raw.rate_pct),
  baseUsd: optionalNum(raw.base_usd),
  amountUsd: num(raw.amount_usd)
});

const toPayment = (raw: InvoicePaymentRaw): PaymentDto => ({
  id: raw.id,
  paidAt: raw.paid_at,
  amountUsd: num(raw.amount_usd),
  method:
    raw.method === PaymentMethodKind.CARD
      ? PaymentMethodKind.CARD
      : PaymentMethodKind.BANK_TRANSFER,
  reference: raw.reference,
  note: raw.note || undefined
});

export const toInvoice = (raw: InvoiceRaw): InvoiceDto => ({
  id: raw.id,
  number: raw.number,
  tenantCode: raw.tenant_code,
  periodStart: raw.period_start,
  periodEnd: raw.period_end,
  issuedAt: raw.issued_at ?? undefined,
  dueAt: raw.due_at ?? undefined,
  // An unknown status offers no action, like a void invoice
  status: STATUSES.get(raw.status) ?? InvoiceStatus.VOID,
  lines: (raw.lines ?? []).map(toLine),
  payments: (raw.payments ?? []).map(toPayment),
  totalUsd: num(raw.total_usd),
  paidUsd: num(raw.paid_usd),
  outstandingUsd: num(raw.outstanding_usd),
  note: raw.note || undefined
});

export const toShareCheck = (raw: RevenueShareCheckRaw): RevenueShareCheckDto => ({
  billedBaseUsd: num(raw.billed_base_usd),
  currentBaseUsd: num(raw.current_base_usd),
  billedAmountUsd: num(raw.billed_amount_usd),
  currentAmountUsd: num(raw.current_amount_usd),
  mismatch: raw.mismatch
});

export const toOverview = (raw: BillingOverviewRaw): BillingOverviewDto => ({
  asOf: raw.as_of,
  months: raw.months ?? [],
  segments: (raw.segments ?? []).map((s) => ({
    tenantCode: s.tenant_code,
    monthlyUsd: num(s.monthly_usd),
    from: s.from,
    to: s.to ?? undefined
  })),
  revenueShare: (raw.revenue_share ?? []).map((r) => ({
    month: r.month,
    tenantCode: r.tenant_code,
    amountUsd: num(r.amount_usd)
  }))
});

export const toGenerateResult = (raw: GenerateInvoicesRaw): GenerateResultDto => ({
  month: raw.month,
  createdCount: raw.created?.length ?? 0,
  existingCount: raw.existing,
  skippedCodes: (raw.skipped ?? []).map((s) => s.tenant_code)
});

export const toPaymentBody = (input: PaymentInput): PaymentBody => ({
  amount_usd: input.amountUsd,
  method: input.method,
  reference: input.reference,
  ...(input.note && { note: input.note }),
  paid_at: input.paidAt
});
