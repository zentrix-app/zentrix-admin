import type { RoleShares } from '@/lib/role-shares';

export enum SettlementStatus {
  OPEN = 'OPEN',
  RELEASED = 'RELEASED'
}

// How a settlement was made
export enum SettlementSource {
  MANUAL = 'MANUAL',
  SCHEDULE = 'SCHEDULE',
  REALTIME = 'REALTIME'
}

// When a broker's settlements are made
export enum SettlementMode {
  MANUAL = 'MANUAL',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  REALTIME = 'REALTIME'
}

export enum DepositStatus {
  // The sender is no broker's wallet
  UNKNOWN = 'UNKNOWN',
  // Some of the money is not used yet
  WAITING = 'WAITING',
  USED = 'USED',
  IGNORED = 'IGNORED'
}

export interface SettlementPaymentDto {
  id: string;
  amountUsd: string;
  reference: string;
  note: string;
  paidAt: string;
  // Only for a payment read from the chain, which nobody can void
  txHash?: string;
}

// Money that moves to available balances when the settlement is released, and why it may differ from the amount owed
export interface SettlementReleaseDto {
  amountUsd: string;
  // Commission from before the holding step
  alreadyAvailableUsd: string;
  // Recalled from money an earlier settlement released
  recalledUsd: string;
}

// Money stays decimal strings: what a broker owes is compared exactly
export interface SettlementDto {
  id: string;
  tenantId: string;
  tenantCode: string;
  // Last UTC day covered, YYYY-MM-DD
  lastDay: string;
  // Exclusive end; a moment inside lastDay unless it closed a whole day
  cutoff: string;
  source: SettlementSource;
  status: SettlementStatus;
  expectedUsd: string;
  // Zentrix's part of expectedUsd; absent for everybody but super admins
  platformFeeUsd?: string;
  // Who gets the rest; absent on an older backend, like release
  shares?: RoleShares;
  release?: SettlementReleaseDto;
  paidUsd: string;
  // Credit from earlier overpaid settlements, already taken off outstandingUsd
  carriedUsd: string;
  outstandingUsd: string;
  tradeCount: number;
  clawbackCount: number;
  note: string;
  createdAt: string;
  releasedAt?: string;
  payments: SettlementPaymentDto[];
}

export interface ReceivableDto {
  tenantId: string;
  tenantCode: string;
  unsettledUsd: string;
  oldestUnsettledAt?: string;
  outstandingUsd: string;
  heldUsd: string;
  creditUsd: string;
}

export interface SolvencyDto {
  vaultUsdt?: string;
  heldUsd: string;
  payableUsd: string;
  owedByBrokersUsd: string;
  covered: boolean;
}

export interface BrokerWalletDto {
  id: string;
  address: string;
  label: string;
}

// The wallet brokers pay USDT to
export interface TreasuryDto {
  address: string;
  chainId: number;
  // Last successful read of the chain
  checkedAt?: string;
}

export interface TenantAutomationDto {
  tenantId: string;
  tenantCode: string;
  mode: SettlementMode;
  // Realtime releases stopped at this UTC day, whose statement differs from the recorded trades
  blockedDate?: string;
  // Received and not used by any settlement yet
  waitingUsd: string;
  wallets: BrokerWalletDto[];
}

export interface SettlementAutomationDto {
  // Absent while the server has no treasury address
  treasury?: TreasuryDto;
  byTenant: Map<string, TenantAutomationDto>;
}

export interface DepositDto {
  id: string;
  // Absent while the sender is no broker's wallet
  tenantCode?: string;
  chainId: number;
  txHash: string;
  fromAddress: string;
  amountUsd: string;
  remainingUsd: string;
  receivedAt: string;
  status: DepositStatus;
  ignoreReason: string;
}
