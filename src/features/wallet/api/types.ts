export enum WithdrawalStatus {
  REQUESTED = 'REQUESTED',
  // wallet-svc emits PENDING for a freshly requested withdrawal
  PENDING = 'PENDING',
  // Over the approval threshold: money is held, nothing was handed to payout-svc
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  BROADCAST = 'BROADCAST',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
  // payout-svc gave up after possibly sending a tx; the only status an admin confirms or refunds
  NEEDS_REVIEW = 'NEEDS_REVIEW'
}

export enum WithdrawalSource {
  MANUAL = 'MANUAL',
  // Created by the auto-withdraw worker
  AUTO = 'AUTO'
}

export enum WalletAccountStatus {
  ACTIVE = 'ACTIVE',
  FROZEN = 'FROZEN'
}

export enum LedgerType {
  // Earned but held until the broker has paid Zentrix for the trade
  COMMISSION = 'COMMISSION',
  COMMISSION_RELEASE = 'COMMISSION_RELEASE',
  CLAWBACK = 'CLAWBACK',
  WITHDRAW_HOLD = 'WITHDRAW_HOLD',
  WITHDRAW_SUCCESS = 'WITHDRAW_SUCCESS',
  WITHDRAW_REFUND = 'WITHDRAW_REFUND',
  ADJUSTMENT = 'ADJUSTMENT'
}

// One member's wallet at one tenant
export interface WalletRef {
  tenantId: string;
  tenantUserId: string;
}

// Raw wallet-svc GET /balances/:tenantId/:tenantUserId
export interface WalletAccountRaw {
  id: string;
  currency: string;
  available_balance: string;
  pending_balance: string;
  held_balance: string;
  total_withdrawn: string;
  status: string;
  frozen_reason?: string | null;
}

// Balances stay decimal strings so adjustments are computed exactly
export interface WalletAccountDto {
  id: string;
  currency: string;
  available: string;
  // Held for withdrawals on their way out
  pending: string;
  // Commission waiting for the broker's payment
  held: string;
  withdrawn: string;
  status: WalletAccountStatus;
  frozenReason?: string;
}

// Raw ledger row; amount is always positive, the before/after pairs carry the direction
export interface LedgerEntryRaw {
  id: string;
  type: string;
  amount: string;
  available_before: string;
  available_after: string;
  pending_before: string;
  pending_after: string;
  held_before: string;
  held_after: string;
  reference_type: string;
  reference_id: string;
  // Ticket or withdrawal id, or empty
  ref: string;
  // Clawback reason code or the text of an adjustment, or empty
  reason: string;
  created_at: string;
}

export interface LedgerEntryDto {
  id: string;
  type: string;
  availableChange: string;
  availableAfter: string;
  pendingChange: string;
  pendingAfter: string;
  heldChange: string;
  heldAfter: string;
  reference: string;
  reason: string;
  createdAt: string;
}

export interface AdjustBalanceInput extends WalletRef {
  // Signed decimal string, up to 6 decimals
  amount: string;
  reason: string;
  idempotencyKey: string;
}

export interface WithdrawalRecordDto {
  id: string;
  tenantId: string;
  userId: string;
  payoutWalletId: string;
  payoutAddress?: string;
  amount: number;
  fee: number;
  netAmount: number;
  currency: string;
  status: WithdrawalStatus;
  txHash?: string;
  createdAt: string;
  updatedAt?: string;
}

// Admin confirm body; wallet-svc stores both on the settled row
export interface ConfirmWithdrawalInput {
  txHash: string;
  blockNumber: number;
  // Super admins only, after the chain check refused
  overrideChainCheck?: boolean;
}
