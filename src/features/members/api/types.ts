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

// All-time commission as decimal strings: gross - recalled = net
export interface MemberCommissionDto {
  net: string;
  // Absent on a backend that does not report the recalled amount
  gross?: string;
  recalled?: string;
}

export interface MemberDto {
  id: string;
  tenantId: string;
  tenantCode: string;
  name: string;
  initials: string;
  avatarTone: 1 | 2 | 3 | 4 | 5;
  level: MemberLevel;
  // F2 the broker has placed under nobody yet; their trades wait
  unlinked: boolean;
  // F2 placed directly under an F0, with no F1 between them
  underF0: boolean;
  uplineName?: string;
  // Absent until the member signs in to Zentrix
  email?: string;
  // The broker's own id of this client
  clientId?: string;
  // False: placed in the tree by the broker, never logged in; commission waits in the wallet
  signedIn: boolean;
  mtAccounts: string[];
  // Traded lots in the current month
  monthLots: number;
  totalLots: number;
  trades: number;
  commission: MemberCommissionDto;
  availableBalance: number;
  pendingBalance: number;
  heldBalance: number;
  totalWithdrawn: number;
  lastTradeAt?: string;
  // Date the member joined the tree (YYYY-MM-DD)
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
