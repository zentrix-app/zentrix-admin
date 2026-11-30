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

export enum TreeRole {
  F0 = 'F0',
  F1 = 'F1',
  F2 = 'F2'
}

// Raw tenant_user row from wallet-svc GET /tree/:tenantId/:tenantUserId
export interface TreeMemberRaw {
  id: string;
  external_user_uuid: string;
  role: TreeRole;
  referral_code?: string;
  parent_tenant_user_id?: string;
  linked_at?: string;
  status: string;
  user_name?: string;
  user_email?: string;
  account_number?: string;
  total_lots: string;
  total_commission: string;
}

// Go nil slices serialize as null; unlinked is only sent for an F0 viewer
export interface WalletTreeRaw {
  viewer: TreeMemberRaw;
  downlines: TreeMemberRaw[] | null;
  unlinked?: TreeMemberRaw[] | null;
}

export interface TreeMemberDto {
  id: string;
  externalUserId: string;
  role: TreeRole;
  referralCode?: string;
  parentId?: string;
  linkedAt?: string;
  status: string;
  name?: string;
  email?: string;
  accountNumber?: string;
  totalLots: number;
  totalCommission: number;
}

// Viewer plus every member below it (all depths) and the tenant's unlinked traders
export interface WalletTreeDto {
  viewer: TreeMemberDto;
  downlines: TreeMemberDto[];
  unlinked: TreeMemberDto[];
}
