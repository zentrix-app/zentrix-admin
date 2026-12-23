import type { Decimal } from './admin.types';

// Raw /api/v1/admin/* SaaS payloads (backend-go docs/api/admin-operations-api.md, section 7)

// null means unlimited
export interface PlanLimitsRaw {
  members: number | null;
  trades: number | null;
  payouts: number | null;
  operators: number | null;
}

export interface PlanRaw {
  id: string;
  tier: string;
  name: string;
  description: string;
  monthly_price_usd: Decimal;
  revenue_share_pct: Decimal;
  limits: Partial<PlanLimitsRaw> | null;
  features: string[] | null;
  is_public: boolean;
  tenant_count: number;
}

export interface PlanBody {
  tier: string;
  name: string;
  description: string;
  monthly_price_usd: Decimal;
  revenue_share_pct: Decimal;
  limits: PlanLimitsRaw;
}

export interface SubscriptionRaw {
  id: string;
  tenant_id: string;
  tenant_code: string;
  plan_id: string;
  plan_name: string;
  plan_tier: string;
  status: string;
  cycle: string;
  // Monthly price in force, already the negotiated one when there is one
  monthly_price_usd: Decimal;
  custom_price_usd: Decimal | null;
  revenue_share_pct: Decimal;
  started_at: string;
  current_period_start: string;
  // Exclusive
  current_period_end: string;
  trial_ends_at: string | null;
  ended_at: string | null;
}

// PUT replaces every term: a missing price means list price, a missing trial means none
export interface SubscriptionBody {
  plan_id: string;
  cycle: string;
  custom_price_usd?: Decimal;
  trial_ends_at?: string;
}

export interface UsageRaw {
  tenant_id: string;
  tenant_code: string;
  month: string;
  period_start: string;
  // Exclusive
  period_end: string;
  plan_id: string | null;
  members: number;
  trades: number;
  payouts: number;
  operators: number;
  limits: Partial<PlanLimitsRaw> | null;
}

export interface InvoiceLineRaw {
  kind: string;
  description: string;
  amount_usd: Decimal;
  quantity?: number;
  unit_amount_usd?: Decimal;
  rate_pct?: Decimal;
  base_usd?: Decimal;
}

export interface InvoicePaymentRaw {
  id: string;
  amount_usd: Decimal;
  method: string;
  reference: string;
  note: string | null;
  paid_at: string;
}

export interface InvoiceRaw {
  id: string;
  number: string;
  tenant_id: string;
  tenant_code: string;
  period_start: string;
  // Exclusive
  period_end: string;
  status: string;
  lines: InvoiceLineRaw[] | null;
  total_usd: Decimal;
  paid_usd: Decimal;
  outstanding_usd: Decimal;
  note: string | null;
  issued_at: string | null;
  due_at: string | null;
  payments: InvoicePaymentRaw[] | null;
  // Only on GET /invoices/:id
  revenue_share_check?: RevenueShareCheckRaw;
}

// Revenue share on the invoice next to the one recomputed from today's trades
export interface RevenueShareCheckRaw {
  billed_base_usd: Decimal;
  current_base_usd: Decimal;
  billed_amount_usd: Decimal;
  current_amount_usd: Decimal;
  mismatch: boolean;
}

export interface PaymentBody {
  amount_usd: Decimal;
  method: string;
  reference: string;
  note?: string;
  paid_at: string;
}

export interface GenerateInvoicesRaw {
  month: string;
  created: InvoiceRaw[] | null;
  // Tenants that already had an invoice for the month
  existing: number;
  // Tenants with nothing to charge
  skipped: { tenant_id: string; tenant_code: string }[] | null;
}

export interface BillingOverviewRaw {
  as_of: string;
  months: string[];
  mrr: {
    month: string;
    subscription_usd: Decimal;
    revenue_share_usd: Decimal;
    total_usd: Decimal;
  }[];
  segments: {
    tenant_id: string;
    tenant_code: string;
    plan_id: string;
    monthly_usd: Decimal;
    from: string;
    to: string | null;
  }[];
  revenue_share: {
    month: string;
    tenant_id: string;
    tenant_code: string;
    rate_pct: Decimal;
    base_usd: Decimal;
    amount_usd: Decimal;
  }[];
}

export interface FeatureFlagRaw {
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  overrides: { tenant_id: string; enabled: boolean }[] | null;
  updated_by: string | null;
  updated_by_email: string | null;
  updated_at: string;
}
