export enum PayoutStatus {
  REQUESTED = 'REQUESTED',
  // Unsigned, waiting for the next daily limit or for money in the vault
  QUEUED = 'QUEUED',
  BROADCAST = 'BROADCAST',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED'
}

export enum QueueReason {
  DAILY_LIMIT = 'DAILY_LIMIT',
  VAULT_FUNDS = 'VAULT_FUNDS',
  VAULT_PAUSED = 'VAULT_PAUSED'
}

export interface PayoutDetailDto {
  withdrawalId: string;
  tenantId: string;
  tenantUserId: string;
  toAddress: string;
  receiveAmount: number;
  currency: string;
  txHash?: string;
  status: PayoutStatus;
  broadcastAt?: string;
  confirmedAt?: string;
  errorReason?: string;
  updatedAt: string;
}

// Raw payout-svc payload; decimals arrive as strings
export interface HotWalletBalanceRaw {
  network: string;
  native_gas_bnb: string;
  token_usdt: string;
  tracked_count: number;
}

// System-wide hot wallet read from chain; the API returns no address
export interface HotWalletBalanceDto {
  network: string;
  usdt: number;
  gasBnb: number;
  // Payouts still being tracked on chain
  trackedCount: number;
}
