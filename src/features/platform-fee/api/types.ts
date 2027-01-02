// The broker's default rate, used by every symbol without one of its own
export const DEFAULT_SYMBOL = '*';

export enum PlatformLedgerType {
  FEE = 'FEE',
  CLAWBACK = 'CLAWBACK',
  TRANSFER = 'TRANSFER',
  TRANSFER_VOID = 'TRANSFER_VOID'
}

// Money stays decimal strings
export interface FeeRateDto {
  id: string;
  // Upper case, or DEFAULT_SYMBOL
  symbol: string;
  usdPerLot: string;
  from: string;
  // Absent for the rate in force
  to?: string;
  createdBy?: string;
}

// A symbol traded in the last 30 days
export interface TradedSymbolDto {
  symbol: string;
  lots: string;
  rebateUsd: string;
}

export interface FeeRatesDto {
  // In force now, by symbol
  current: Map<string, FeeRateDto>;
  // Ended rates, newest first
  history: FeeRateDto[];
  // Most lots first
  traded: TradedSymbolDto[];
}

export interface BrokerFeeDto {
  tenantId: string;
  tenantCode: string;
  tenantName: string;
  earnedUsd: string;
  heldUsd: string;
}

export interface PlatformWalletDto {
  // Negative when a broker recalled fees that were already transferred
  balanceUsd: string;
  heldUsd: string;
  earnedUsd: string;
  transferredUsd: string;
  brokers: BrokerFeeDto[];
}

export interface PlatformLedgerDto {
  seq: number;
  // One of PlatformLedgerType, or a newer one
  type: string;
  amountUsd: string;
  balanceAfter: string;
  tenantCode?: string;
  settlementId?: string;
  ticket?: string;
  txHash?: string;
  createdAt: string;
}

export interface PlatformTransferDto {
  id: string;
  amountUsd: string;
  toAddress: string;
  txHash: string;
  note: string;
  transferredAt: string;
  recordedBy?: string;
  voidedAt?: string;
  voidReason: string;
}
