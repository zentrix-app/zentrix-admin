export enum MemberLevel {
  F0 = 'F0',
  F1 = 'F1',
  F2 = 'F2'
}

export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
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
  // Joined the broker but no F1 has them yet
  unlinked: boolean;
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
  heldBalance: number;
  totalWithdrawn: number;
  lastTradeAt?: string;
  // Date the member joined the referral tree (YYYY-MM-DD)
  joinedAt?: string;
  status: MemberStatus;
  // Kept after the member is active again, so read it together with the status
  statusReason?: string;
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
