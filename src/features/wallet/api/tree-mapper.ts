import type { TreeMemberDto, TreeMemberRaw, WalletTreeDto, WalletTreeRaw } from './types';

function toTreeMember(raw: TreeMemberRaw): TreeMemberDto {
  return {
    id: raw.id,
    externalUserId: raw.external_user_uuid,
    role: raw.role,
    referralCode: raw.referral_code,
    parentId: raw.parent_tenant_user_id,
    linkedAt: raw.linked_at,
    status: raw.status,
    name: raw.user_name,
    email: raw.user_email,
    accountNumber: raw.account_number,
    totalLots: Number(raw.total_lots),
    totalCommission: Number(raw.total_commission)
  };
}

export function toWalletTree(raw: WalletTreeRaw): WalletTreeDto {
  return {
    viewer: toTreeMember(raw.viewer),
    downlines: (raw.downlines ?? []).map(toTreeMember),
    unlinked: (raw.unlinked ?? []).map(toTreeMember)
  };
}
