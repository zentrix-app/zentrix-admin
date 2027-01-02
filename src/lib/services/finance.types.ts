// Raw settlement, reconciliation, refused-data and notice payloads; money is decimal strings
import type { Decimal, RoleSharesRaw } from './admin.types';

export interface SettlementPaymentRaw {
  id: string;
  amount_usd: Decimal;
  reference: string;
  note: string;
  paid_at: string;
  created_at: string;
  // Set for a payment read from the chain, whose reference is the upper-cased tx hash; missing from an older backend
  deposit_id?: string | null;
}

export interface SettlementRaw {
  id: string;
  tenant_id: string;
  tenant_code: string;
  // Exclusive UTC instant: midnight after the last covered day, or any moment
  cutoff: string;
  status: string;
  // Missing from an older backend, where every settlement is made by hand
  source?: string;
  expected_usd: Decimal;
  // Zentrix's part of expected_usd; only a super admin gets it
  platform_fee_usd?: Decimal;
  // This and the next three are missing from a backend without the breakdown
  shares?: RoleSharesRaw;
  // What reaches available balances: expected - already_available + recalled_released
  release_usd?: Decimal;
  already_available_usd?: Decimal;
  recalled_released_usd?: Decimal;
  paid_usd: Decimal;
  // Credit from earlier overpaid settlements, already taken off outstanding_usd
  carried_usd: Decimal;
  outstanding_usd: Decimal;
  trade_count: number;
  clawback_count: number;
  note: string;
  created_at: string;
  released_at: string | null;
  payments: SettlementPaymentRaw[] | null;
}

export interface ReceivableRaw {
  tenant_id: string;
  tenant_code: string;
  unsettled_usd: Decimal;
  oldest_unsettled_close_time: string | null;
  open_expected_usd: Decimal;
  open_paid_usd: Decimal;
  outstanding_usd: Decimal;
  held_usd: Decimal;
  // What the broker overpaid and has not used yet
  credit_usd: Decimal;
}

export interface SolvencyRaw {
  // Null when the vault could not be read
  vault_usdt: Decimal | null;
  available_usd: Decimal;
  pending_usd: Decimal;
  held_usd: Decimal;
  payable_usd: Decimal;
  outstanding_from_brokers_usd: Decimal;
  covered: boolean;
}

export interface CreateSettlementBody {
  tenant_id: string;
  // Last UTC day the settlement covers, YYYY-MM-DD; left out to settle until now
  cutoff_date?: string;
  note?: string;
}

export interface SettlementPaymentBody {
  amount_usd: Decimal;
  reference: string;
  note?: string;
  paid_at: string;
  // Confirms an amount above the outstanding one; the excess becomes the broker's credit
  allow_overpaid?: boolean;
}

export interface BrokerWalletRaw {
  id: string;
  address: string;
  label: string;
  created_at: string;
}

export interface TreasuryRaw {
  address: string;
  token: string;
  chain_id: number;
  // Last successful read of the chain
  checked_at: string | null;
}

export interface TenantAutomationRaw {
  tenant_id: string;
  tenant_code: string;
  mode: string;
  // First UTC day whose statement stops the realtime release, YYYY-MM-DD
  blocked_date: string | null;
  // Received from the broker and not used by any settlement yet
  waiting_usd: Decimal;
  wallets: BrokerWalletRaw[] | null;
}

export interface SettlementAutomationRaw {
  // Null while the server has no treasury address, so nothing is read from the chain
  treasury: TreasuryRaw | null;
  tenants: TenantAutomationRaw[] | null;
}

export interface DepositRaw {
  id: string;
  // Null while the sender is no broker's wallet
  tenant_id: string | null;
  tenant_code: string | null;
  chain_id: number;
  tx_hash: string;
  from_address: string;
  amount_usd: Decimal;
  remaining_usd: Decimal;
  received_at: string;
  status: string;
  ignore_reason: string;
}

export interface AddBrokerWalletBody {
  tenant_id: string;
  address: string;
  label?: string;
}

export interface ReconciliationSideRaw {
  trades: number;
  clawbacks: number;
  rebate_usd: Decimal;
  clawback_usd: Decimal;
}

export interface ReconciliationLineRaw {
  kind: string;
  ref: string;
  amount_usd: Decimal;
}

export interface ReconciliationRaw {
  tenant_id: string;
  tenant_code: string;
  date: string;
  statement_status: string | null;
  statement: ReconciliationSideRaw;
  recorded: ReconciliationSideRaw;
  // Each list holds at most 100 rows; counts has the real numbers
  missing: ReconciliationLineRaw[] | null;
  mismatched: { kind: string; ref: string; statement_usd: Decimal; recorded_usd: Decimal }[] | null;
  not_in_statement: ReconciliationLineRaw[] | null;
  counts: { missing: number; mismatched: number; not_in_statement: number };
  ok: boolean;
}

export interface IngestFailureRaw {
  id: string;
  tenant_id: string;
  tenant_code: string;
  source: string;
  kind: string;
  ref: string;
  statement_date: string | null;
  reason: string;
  status: string;
  attempts: number;
  created_at: string;
  updated_at: string;
  resolved_note: string;
}

export interface NoticeRaw {
  key: string;
  level: string;
  tenant_id: string | null;
  tenant_code: string | null;
  title: string;
  detail: string;
  href: string;
}

export interface SubmissionRaw {
  id: string;
  statement_date: string;
  file_name: string;
  trade_count: number;
  clawback_count: number;
  rebate_total_usd: Decimal;
  clawback_total_usd: Decimal;
  status: string;
  reject_reason: string;
  submitted_by_email: string | null;
  created_at: string;
  reviewed_at: string | null;
}
