export enum WithdrawalStatus {
  REQUESTED = 'REQUESTED',
  // wallet-svc emits PENDING for a freshly requested withdrawal
  PENDING = 'PENDING',
  BROADCAST = 'BROADCAST',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
  // payout-svc gave up; only this status can be confirmed or refunded by an admin
  NEEDS_REVIEW = 'NEEDS_REVIEW'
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
