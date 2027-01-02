// Raw /api/v1/admin/* payloads (backend-go admin-svc); money and lots are decimal strings
export type Decimal = string;

// Net commission by role in the trade; the three parts add up to the amount beside them
export interface RoleSharesRaw {
  f0_usd: Decimal;
  f1_usd: Decimal;
  f2_usd: Decimal;
}

// Status, role and source fields stay plain strings: they are unvalidated wire values that each mapper normalizes to its domain enum

export interface AdminTenantRaw {
  id: string;
  code: string;
  name: string;
  status: string;
  // Empty: issued invoices are not emailed
  billing_email: string;
  created_at: string;
  sso_configured: boolean;
  members: { f0: number; f1: number; f2: number; total: number; unlinked: number };
  trading_accounts: number;
  unowned_accounts: number;
  partner_clients: number;
  f0_names: string[];
  f0: {
    tenant_user_id: string;
    client_id: string;
    name: string;
    email: string;
    since: string;
  } | null;
  last_trade_received_at: string | null;
  last_statement: { date: string; status: string; source: string; received_at: string } | null;
  window: {
    days: number;
    trades: number;
    lots: Decimal;
    rebate_usd: Decimal;
    clawback_usd: Decimal;
    // What members got, net of commission_recalled_usd
    commission_usd: Decimal;
    // Missing from an older backend
    commission_recalled_usd?: Decimal;
    // Missing from a backend without the breakdown
    shares?: RoleSharesRaw;
    month_commission_usd: Decimal;
  };
  withdrawals_in_review: number;
  // Missing from a backend without the approval step
  withdrawals_pending_approval?: number;
  withdrawals_in_progress: number;
  withdrawals_in_progress_amount: Decimal;
}

// F0/F1/F2 positions as the broker reported them
export interface AdminBrokerTreeRaw {
  // Null: this broker does not send the tree yet
  last_reported_at: string | null;
  clients_total: number;
  in_tree: number;
  not_signed_in: number;
  problems:
    | {
        client_id: string;
        name?: string | null;
        tier?: string | null;
        parent_client_id?: string | null;
        problem?: string | null;
        reported_at?: string | null;
      }[]
    | null;
}

export interface AdminMemberRaw {
  tenant_user_id: string;
  tenant_id: string;
  tenant_code: string;
  user_id: number;
  name: string;
  email: string;
  // The broker's own id of this client
  client_id?: string;
  // False: placed by the broker, never logged in to Zentrix; missing from an older backend
  signed_in?: boolean;
  role: string;
  status: string;
  parent_tenant_user_id: string | null;
  parent_name: string | null;
  linked_at: string | null;
  created_at: string;
  accounts: string[];
  trades: number;
  lots: Decimal;
  month_lots: Decimal;
  rebate_usd: Decimal;
  // Net of commission_recalled_usd, held_balance included
  commission_usd: Decimal;
  // Missing from an older backend
  commission_recalled_usd?: Decimal;
  available_balance: Decimal;
  pending_balance: Decimal;
  held_balance: Decimal;
  total_withdrawn: Decimal;
  last_trade_at: string | null;
  // Null while the member has no wallet yet
  wallet_status?: string | null;
  frozen_reason?: string | null;
  // Why an admin last suspended or activated the member
  status_reason?: string | null;
}

export interface AdminUnownedAccountRaw {
  id: string;
  tenant_id: string;
  tenant_code: string;
  account_number: string;
  external_client_id: string | null;
  platform: string | null;
  account_type: string;
  currency: string;
  created_at: string;
  trades: number;
  rebate_usd: Decimal;
  last_trade_at: string | null;
  month_lots: Decimal;
}

// One member's part of a trade
export interface AdminTradeShareRaw {
  tenant_user_id: string;
  name: string;
  role: string;
  r1: Decimal | null;
  r2: Decimal | null;
  amount_usd: Decimal;
  recalled_usd: Decimal;
  held: boolean;
}

export interface AdminTradeRaw {
  id: string;
  tenant_id: string;
  tenant_code: string;
  ticket: string;
  type: string;
  symbol: string;
  lots: Decimal;
  close_time: string;
  rebate_amount: Decimal;
  rebate_currency: string;
  rebate_usd: Decimal;
  // Zentrix's part of rebate_usd, with its sign; only a super admin gets it
  platform_fee_usd?: Decimal;
  status: string;
  received_at: string;
  account_number: string;
  user_name: string | null;
  role: string | null;
  // Both missing from a backend without the split
  f1_name?: string | null;
  shares?: AdminTradeShareRaw[];
}

export interface AdminPayoutRaw {
  // Only set while the payout is QUEUED
  queue_reason?: string | null;
  // Missing from an older backend
  chain_id?: number | null;
  send_error?: string | null;
  next_attempt_at?: string | null;
  status: string;
  tx_hash: string;
  confirmed_block: number | null;
  failure_reason: string | null;
  broadcast_at: string;
  updated_at: string | null;
}

export interface AdminWithdrawalRaw {
  id: string;
  tenant_id: string;
  tenant_code: string;
  tenant_user_id: string;
  user_name: string;
  user_email: string;
  role: string;
  amount: Decimal;
  fee: Decimal;
  receive_amount: Decimal;
  network: string;
  wallet_address: string;
  status: string;
  tx_hash: string | null;
  requested_at: string;
  broadcast_at: string | null;
  confirmed_block: number | null;
  completed_at: string | null;
  failure_reason: string | null;
  reviewed_by: string | null;
  source?: string;
  approved_by?: string | null;
  approved_at?: string | null;
  payout: AdminPayoutRaw | null;
}

export interface AdminWithdrawalSummaryRaw {
  status: AdminWithdrawalRaw['status'];
  count: number;
  amount: Decimal;
}

export interface AdminStatementRaw {
  id: string;
  tenant_id: string;
  tenant_code: string;
  tenant_name: string;
  date: string;
  source: string;
  status: string;
  lines_total: number;
  lines_accepted: number;
  lines_rejected: number;
  error: string | null;
  received_at: string;
}

export interface AdminAgentRaw {
  tenant_user_id: string;
  tenant_id: string;
  tenant_code: string;
  name: string;
  email: string;
  joined_at: string;
  traders: number;
  active_traders: number;
  trades: number;
  lots: Decimal;
  rebate_usd: Decimal;
  clawback_usd: Decimal;
  commission_usd: Decimal;
  prev_commission_usd: Decimal;
  r1: Decimal | null;
  r2: Decimal | null;
  trend: Decimal[];
  top_traders: { tenant_user_id: string; name: string; commission_usd: Decimal }[];
}

export interface AdminActivityRaw {
  window_minutes: number;
  trades: number;
  active_accounts: number;
  buckets: { at: string; trades: number }[];
}

// Grouped facts: d day (VN), t tenant code, r tier, a F1 branch id, s symbol, k account type
interface FactKeys {
  d: string;
  t: string;
  r: string;
  a: string;
}

export interface AdminAnalyticsRaw {
  from: string;
  to: string;
  time_zone: string;
  large_withdrawal_usdt: number;
  tenants: { code: string; name: string }[];
  agents: { id: string; tenant: string; name: string; joined_at: string }[];
  commission: (FactKeys & { s: string; k: string; commission: Decimal; clawback: Decimal })[];
  trades: (FactKeys & { s: string; k: string; lots: Decimal; trades: number })[];
  new_members: (FactKeys & { n: number })[];
  member_totals: (Omit<FactKeys, 'd'> & { n: number; linked: number })[];
  withdrawals: (FactKeys & {
    large: boolean;
    n: number;
    amount: Decimal;
    confirmed: number;
    fast: number;
  })[];
  statements: { t: string; date: string; status: string }[];
}

export interface AdminListParams {
  tenant_id?: string;
  status?: string;
  type?: string;
  role?: string;
  symbol?: string;
  search?: string;
  from?: string;
  to?: string;
  // Statements only: newest receipt per tenant and day
  latest?: boolean;
  page?: number;
  page_size?: number;
}
