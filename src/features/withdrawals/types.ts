import type { ZAvatarTone } from '@/components/zentrix/primitives';
import type { WithdrawalRecordDto } from '@/features/wallet/api/types';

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
  F1 = 'F1',
  F2 = 'F2'
}

export enum RefundReason {
  DROPPED = 'dropped',
  CHAIN_FAIL = 'chain_fail',
  PRE_BROADCAST = 'pre_broadcast'
}

// Fields the withdrawal DTO lacks; sample-backed until admin endpoints expose them
export interface WithdrawalUserSample {
  name: string;
  initials: string;
  tone: ZAvatarTone;
  tier?: UserTier;
}

export interface WithdrawalChainSample {
  state: ChainState;
  confirmations?: number;
  checkCount?: number;
  lastCheckMinAgo?: number;
  nonce?: number;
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
  record: WithdrawalRecordDto;
  tab: WithdrawalTab;
  tenant: WithdrawalTenantView;
  user: WithdrawalUserSample;
  amount: number;
  netAmount: number;
  currency: string;
  address?: string;
  txHash?: string;
  createdAt: Date;
  broadcastAt?: Date;
  settledAt?: Date;
  chain: WithdrawalChainSample;
  // Admin confirm/refund is only accepted by wallet-svc for NEEDS_REVIEW
  settleable: boolean;
}

export interface WithdrawalStat {
  tab: WithdrawalTab;
  label: string;
  count: number;
  total: number;
}
