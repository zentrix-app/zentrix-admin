import type { MemberLevel } from '@/features/members/api/types';

export enum TradeType {
  TRADE = 'TRADE',
  CLAWBACK = 'CLAWBACK'
}

export enum TradeStatus {
  // The broker has not said whose client the trader is, so nobody is paid yet
  PENDING = 'PENDING',
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED'
}

// One member's part of a trade; amounts are decimal strings in USD
export interface TradeShareDto {
  tenantUserId: string;
  name: string;
  role: string;
  // Negative on a clawback
  amountUsd: string;
  // Taken back by later clawbacks, positive
  recalledUsd: string;
  // Not withdrawable until the broker's payment is approved
  held: boolean;
}

export interface TradeDto {
  id: string;
  tenantCode: string;
  ticket: string;
  type: TradeType;
  status: TradeStatus;
  symbol: string;
  lots: string;
  closeTime: string;
  receivedAt: string;
  // What the broker pays, in the account's currency and in USD
  rebateAmount: string;
  rebateCurrency: string;
  rebateUsd: string;
  // Zentrix's part of rebateUsd, with its sign; absent for everybody but super admins
  platformFeeUsd?: string;
  accountNumber: string;
  traderName?: string;
  traderRole?: MemberLevel;
  // Agent whose branch the trade was split in
  f1Name?: string;
  // Rates used for the split, null without a deal
  r1Pct: number | null;
  r2Pct: number | null;
  // Only members who got something, F0 first; absent on a backend that does not report the split
  shares?: TradeShareDto[];
}

export interface TradeFilters {
  search: string;
  type?: TradeType;
  status?: TradeStatus;
  // Close days in Vietnam time, both included
  fromDay?: string;
  toDay?: string;
}
