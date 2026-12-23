export enum MemberLevel {
  F0 = 'F0',
  F1 = 'F1',
  F2 = 'F2'
}

export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  NEGATIVE_BALANCE = 'NEGATIVE_BALANCE',
  UNLINKED = 'UNLINKED'
}

export interface MemberDto {
  id: string;
  tenantId: string;
  tenantCode: string;
  name: string;
  initials: string;
  avatarTone: 1 | 2 | 3 | 4 | 5;
  level: MemberLevel;
  uplineName?: string;
  email: string;
  referralCode?: string;
  mtAccounts: string[];
  // Traded lots in the current month
  monthLots: number;
  totalLots: number;
  trades: number;
  // Commission this member received, net of clawbacks
  commissionUsd: number;
  availableBalance: number;
  pendingBalance: number;
  totalWithdrawn: number;
  lastTradeAt?: string;
  // Date the member joined the referral tree (YYYY-MM-DD)
  joinedAt?: string;
  status: MemberStatus;
  walletFrozen: boolean;
  frozenReason?: string;
}

export interface UnownedMtAccountDto {
  account: string;
  tenantCode: string;
  // "MT5 · STANDARD · USD"
  platform: string;
  lastTradeAt?: string;
  monthLots: number;
  trades: number;
  // Rebate the F0 keeps while the account has no owner
  rebateUsd: number;
}
