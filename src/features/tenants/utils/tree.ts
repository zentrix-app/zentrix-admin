import { TreeRole, type TreeMemberDto, type WalletTreeDto } from '@/features/wallet/api/types';
import type { TenantDto, TenantF0Dto, TenantTreeCounts } from '../api/types';
import { EMPTY_VALUE } from '../constants';

// Downlines span all depths, so roles are counted rather than levels
export function summarizeTree(tree: WalletTreeDto): TenantTreeCounts {
  const byRole: Record<TreeRole, number> = { [TreeRole.F0]: 0, [TreeRole.F1]: 0, [TreeRole.F2]: 0 };
  for (const member of tree.downlines) {
    if (member.role in byRole) byRole[member.role] += 1;
  }
  return { f1: byRole[TreeRole.F1], f2: byRole[TreeRole.F2], unlinked: tree.unlinked.length };
}

export function sampleTreeCounts(tenant: TenantDto): TenantTreeCounts {
  return { f1: tenant.f1Count, f2: tenant.f2Count, unlinked: tenant.unlinkedCount };
}

// "Nguyễn Văn Minh" -> "MN": given name first, matching the design avatars
function nameInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[words.length - 1][0];
  const second = words.length > 1 ? words[0][0] : '';
  return `${first}${second}`.toUpperCase();
}

export function treeViewerToF0(viewer: TreeMemberDto): TenantF0Dto {
  const name = viewer.name || EMPTY_VALUE;
  return {
    name,
    initials: nameInitials(viewer.name ?? ''),
    email: viewer.email ?? '',
    referralCode: viewer.referralCode ?? EMPTY_VALUE,
    brokerClientId: viewer.externalUserId,
    since: viewer.linkedAt ?? ''
  };
}
