export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  VOID = 'VOID'
}

export enum InvoiceLineKind {
  PLAN_FEE = 'PLAN_FEE',
  REVENUE_SHARE = 'REVENUE_SHARE'
}

export enum PaymentMethodKind {
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER'
}

// What the email history says about one invoice
export enum EmailDelivery {
  SENT = 'SENT',
  // Issued a moment ago, the email is still on its way
  PENDING = 'PENDING',
  FAILED = 'FAILED',
  NOT_FOUND = 'NOT_FOUND'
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
  paidAt: string;
  amountUsd: number;
  method: PaymentMethodKind;
  reference: string;
  note?: string;
}

export interface InvoiceDto {
  id: string;
  number: string;
  tenantCode: string;
  periodStart: string;
  // Exclusive
  periodEnd: string;
  // Both absent until the invoice is issued
  issuedAt?: string;
  dueAt?: string;
  status: InvoiceStatus;
  lines: InvoiceLineDto[];
  payments: PaymentDto[];
  totalUsd: number;
  paidUsd: number;
  outstandingUsd: number;
  note?: string;
}

// Billed revenue share next to the one recomputed from today's trades
export interface RevenueShareCheckDto {
  billedBaseUsd: number;
  currentBaseUsd: number;
  billedAmountUsd: number;
  currentAmountUsd: number;
  mismatch: boolean;
}

// Paid subscription span used to compute MRR at any time; trials are excluded
export interface MrrSegmentDto {
  tenantCode: string;
  monthlyUsd: number;
  from: string;
  // Exclusive end; open when absent
  to?: string;
}

export interface RevenueShareDto {
  // YYYY-MM
  month: string;
  tenantCode: string;
  amountUsd: number;
}

export interface BillingOverviewDto {
  // Report day the snapshot describes (YYYY-MM-DD)
  asOf: string;
  // Chart months, oldest first (YYYY-MM); the last one is still running
  months: string[];
  segments: MrrSegmentDto[];
  revenueShare: RevenueShareDto[];
}

export interface GenerateResultDto {
  month: string;
  createdCount: number;
  existingCount: number;
  // Tenants with nothing to charge that month
  skippedCodes: string[];
}

export interface PaymentInput {
  invoiceId: string;
  amountUsd: string;
  method: PaymentMethodKind;
  reference: string;
  note?: string;
  paidAt: string;
}
