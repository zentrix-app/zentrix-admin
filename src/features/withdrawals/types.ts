import type { ZAvatarTone } from '@/components/zentrix/primitives';
import type { WithdrawalStatus } from '@/features/wallet/api/types';

export enum WithdrawalTab {
  REVIEW = 'review',
  RUNNING = 'running',
  SUCCESS = 'success',
  FAILED = 'failed',
  ALL = 'all'
}

// What the chain watcher last saw for the payout tx
export enum ChainState {
  NOT_SENT = 'not_sent',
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
  tenant: WithdrawalTenantView;
  user: WithdrawalUser;
  amount: number;
  fee: number;
  netAmount: number;
  currency: string;
  network: string;
  address?: string;
  txHash?: string;
  createdAt: Date;
  broadcastAt?: Date;
  settledAt?: Date;
  chain: WithdrawalChain;
  // Admin confirm/refund is only accepted by wallet-svc for NEEDS_REVIEW
  settleable: boolean;
}
