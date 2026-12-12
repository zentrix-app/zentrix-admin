export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  VOID = 'VOID'
}

export enum InvoiceLineKind {
  PLAN_FEE = 'PLAN_FEE',
  REVENUE_SHARE = 'REVENUE_SHARE',
  ADJUSTMENT = 'ADJUSTMENT'
}

export enum PaymentMethodKind {
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  NONE = 'NONE'
}

export enum PaymentOutcome {
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED'
}

export interface InvoiceLineDto {
  kind: InvoiceLineKind;
  description: string;
  // Plan fee: billed months × monthly price
  quantity?: number;
  unitAmountUsd?: number;
  // Revenue share: rate (%) × processed commission
  ratePct?: number;
  baseUsd?: number;
  amountUsd: number;
}

export interface PaymentDto {
  id: string;
  at: string;
  amountUsd: number;
  method: PaymentMethodKind;
  outcome: PaymentOutcome;
  reference: string;
  note?: string;
}

export interface InvoiceDto {
  id: string;
  number: string;
  tenantCode: string;
  periodStart: string;
  periodEnd: string;
  issuedAt: string;
  dueAt: string;
  status: InvoiceStatus;
  lines: InvoiceLineDto[];
  payments: PaymentDto[];
  note?: string;
}

export interface PaymentMethodDto {
  kind: PaymentMethodKind;
  label: string;
  detail?: string;
}

// Paid subscription span used to compute MRR at any date; trials are excluded
export interface MrrSegmentDto {
  tenantCode: string;
  planId: string;
  monthlyUsd: number;
  from: string;
  // Exclusive end; open when absent
  to?: string;
}

export interface RevenueShareDto {
  // YYYY-MM
  month: string;
  tenantCode: string;
  ratePct: number;
  commissionUsd: number;
  amountUsd: number;
}

export interface BillingOverviewDto {
  // Business day the snapshot describes (YYYY-MM-DD)
  asOf: string;
  // Chart months, oldest first (YYYY-MM)
  months: string[];
  segments: MrrSegmentDto[];
  revenueShare: RevenueShareDto[];
  paymentMethods: Record<string, PaymentMethodDto>;
}
