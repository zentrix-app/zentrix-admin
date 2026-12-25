export enum SettlementStatus {
  OPEN = 'OPEN',
  RELEASED = 'RELEASED'
}

export interface SettlementPaymentDto {
  id: string;
  amountUsd: string;
  reference: string;
  note: string;
  paidAt: string;
}

// Money stays decimal strings: what a broker owes is compared exactly
export interface SettlementDto {
  id: string;
  tenantId: string;
  tenantCode: string;
  // Last UTC day covered, YYYY-MM-DD
  lastDay: string;
  status: SettlementStatus;
  expectedUsd: string;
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
