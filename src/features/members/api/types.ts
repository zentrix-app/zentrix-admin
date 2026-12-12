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

export enum MtPlatform {
  MT4 = 'MT4',
  MT4_CENT = 'MT4 Cent',
  MT5 = 'MT5'
}

export interface MemberDto {
  id: string;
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
  // Date the member joined the referral tree (YYYY-MM-DD)
  joinedAt?: string;
  status: MemberStatus;
}

export interface UnownedMtAccountDto {
  account: string;
  tenantCode: string;
  platform: MtPlatform;
  lastTradeAt?: string;
  monthLots: number;
}
