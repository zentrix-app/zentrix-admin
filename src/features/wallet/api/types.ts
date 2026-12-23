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
  COMMISSION = 'COMMISSION',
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
  total_withdrawn: string;
  status: string;
  frozen_reason?: string | null;
}

// Balances stay decimal strings so adjustments are computed exactly
export interface WalletAccountDto {
  id: string;
  currency: string;
  available: string;
  pending: string;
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
  reference_type: string;
  reference_id: string;
  created_at: string;
}

export interface LedgerEntryDto {
  id: string;
  type: string;
  availableChange: string;
  availableAfter: string;
  pendingChange: string;
  pendingAfter: string;
  referenceId: string;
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

// Promotes a member who already logged in via SSO to the tenant's F0
export interface CreateF0Input {
  tenantId: string;
  userId: number;
  referralCode: string;
}

export enum TreeRole {
  F0 = 'F0',
  F1 = 'F1',
  F2 = 'F2'
}

// Raw tenant_user row from wallet-svc GET /tree/:tenantId/:tenantUserId
export interface TreeMemberRaw {
  id: string;
  external_user_uuid: string;
  role: TreeRole;
  referral_code?: string;
  parent_tenant_user_id?: string;
  linked_at?: string;
  status: string;
  user_name?: string;
  user_email?: string;
  account_number?: string;
  total_lots: string;
  total_commission: string;
}

// Go nil slices serialize as null; unlinked is only sent for an F0 viewer
export interface WalletTreeRaw {
  viewer: TreeMemberRaw;
  downlines: TreeMemberRaw[] | null;
  unlinked?: TreeMemberRaw[] | null;
}

export interface TreeMemberDto {
  id: string;
  externalUserId: string;
  role: TreeRole;
  referralCode?: string;
  parentId?: string;
  linkedAt?: string;
  status: string;
  name?: string;
  email?: string;
  accountNumber?: string;
  totalLots: number;
  totalCommission: number;
}

// Viewer plus every member below it (all depths) and the tenant's unlinked traders
export interface WalletTreeDto {
  viewer: TreeMemberDto;
  downlines: TreeMemberDto[];
  unlinked: TreeMemberDto[];
}
