export enum VaultRole {
  ADMIN = 'ADMIN',
  RELAYER = 'RELAYER',
  PAUSER = 'PAUSER',
  FUNDER = 'FUNDER'
}

export enum VaultEventType {
  PAID_OUT = 'PaidOut',
  FUNDED = 'Funded',
  FEES_WITHDRAWN = 'FeesWithdrawn',
  TREASURY_WITHDRAWN = 'TreasuryWithdrawn',
  EXCESS_RESCUED = 'ExcessRescued',
  FEE_RECIPIENTS_CHANGED = 'FeeRecipientsChanged',
  PAYOUT_LIMITS_CHANGED = 'PayoutLimitsChanged',
  ROLE_GRANTED = 'RoleGranted',
  ROLE_REVOKED = 'RoleRevoked',
  ADMIN_TRANSFER_STARTED = 'AdminTransferStarted',
  ADMIN_TRANSFER_CANCELLED = 'AdminTransferCancelled',
  ADMIN_TRANSFERRED = 'AdminTransferred',
  PAUSED_STATE_CHANGED = 'PausedStateChanged'
}

// One decoded vault log; amounts are decimal strings in token units
export interface VaultEventDto {
  type: VaultEventType;
  block: number;
  logIndex: number;
  txHash: string;
  // Unix seconds; absent when the block header could not be read
  timestamp?: number;
  account?: string;
  counterparty?: string;
  role?: VaultRole;
  amount?: string;
  secondaryAmount?: string;
  paused?: boolean;
}

// Inclusive block range
export interface BlockRangeDto {
  from: number;
  to: number;
}

export interface VaultAccountDto {
  label: string;
  address: string;
  roles: VaultRole[];
  gasBnb: string;
}

// Live vault state read from chain by the admin server
export interface VaultSnapshotDto {
  network: string;
  chainId: number;
  explorerUrl: string | null;
  vault: string;
  token: string;
  paused: boolean;
  maxPayout: string;
  dailyLimit: string;
  remainingDaily: string;
  available: string;
  totalPaidOut: string;
  pendingFees: string;
  admin: string;
  // Zero address when no admin transfer is pending
  pendingAdmin: string;
  accounts: VaultAccountDto[];
  events: VaultEventDto[];
  scannedFromBlock: number;
  // Ranges the RPC could not serve; events there are unknown, not absent
  missingRanges: BlockRangeDto[];
  headBlock: number;
  readAt: string;
}
