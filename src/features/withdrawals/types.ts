import type { ZAvatarTone } from '@/components/zentrix/primitives';
import type { WithdrawalSource, WithdrawalStatus } from '@/features/wallet/api/types';

export enum WithdrawalTab {
  APPROVAL = 'approval',
  REVIEW = 'review',
  RUNNING = 'running',
  SUCCESS = 'success',
  FAILED = 'failed',
  ALL = 'all'
}

// What the chain watcher last saw for the payout tx
export enum ChainState {
  NOT_SENT = 'not_sent',
  // payout-svc holds it unsigned until the vault can pay
  QUEUED = 'queued',
  // Signed, but the node did not accept it
  REFUSED = 'refused',
  PENDING = 'pending',
  NOT_FOUND = 'not_found',
  CONFIRMED = 'confirmed',
  FAILED = 'failed'
}

export enum UserTier {
  F0 = 'F0',
  F1 = 'F1',
  F2 = 'F2'
}

export enum RefundReason {
  DROPPED = 'dropped',
  CHAIN_FAIL = 'chain_fail',
  PRE_BROADCAST = 'pre_broadcast'
}

export interface WithdrawalUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  tone: ZAvatarTone;
  tier?: UserTier;
}

// What payout-svc last recorded for the payout tx
export interface WithdrawalChain {
  state: ChainState;
  payoutStatus?: string;
  block?: number;
  failureReason?: string;
  checkedAt?: Date;
  // Why the payout waits, and when it is tried again; only while QUEUED
  queueReason?: string;
  nextAttemptAt?: Date;
  // Chain the tx was signed for; unknown for old rows
  chainId?: number;
  sendError?: string;
}

export interface WithdrawalTenantView {
  code: string;
  name: string;
  initial: string;
  tone?: ZAvatarTone;
}

export interface WithdrawalView {
  id: string;
  code: string;
  status: WithdrawalStatus;
  tab: WithdrawalTab;
  source: WithdrawalSource;
  tenantId: string;
  tenant: WithdrawalTenantView;
  user: WithdrawalUser;
  // For totals only; show and export the exact text below
  amount: number;
  amountText: string;
  fee: number;
  netAmountText: string;
  currency: string;
  network: string;
  address?: string;
  txHash?: string;
  createdAt: Date;
  broadcastAt?: Date;
  settledAt?: Date;
  approvedAt?: Date;
  chain: WithdrawalChain;
  // Admin confirm/refund is only accepted by wallet-svc for NEEDS_REVIEW
  settleable: boolean;
  // Approve/reject is only accepted for PENDING_APPROVAL, which was never sent on chain
  approvable: boolean;
}
