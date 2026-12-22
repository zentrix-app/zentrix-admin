import { TreeRole, type TreeMemberDto, type WalletTreeDto } from '@/features/wallet/api/types';
import { initialsOf } from '@/lib/identity';
import type { TenantF0Dto, TenantTreeCounts } from '../api/types';
import { EMPTY_VALUE } from '../constants';

// Downlines span all depths, so roles are counted rather than levels
export function summarizeTree(tree: WalletTreeDto): TenantTreeCounts {
  const byRole: Record<TreeRole, number> = { [TreeRole.F0]: 0, [TreeRole.F1]: 0, [TreeRole.F2]: 0 };
  for (const member of tree.downlines) {
    if (member.role in byRole) byRole[member.role] += 1;
  }
  return { f1: byRole[TreeRole.F1], f2: byRole[TreeRole.F2], unlinked: tree.unlinked.length };
}

export function treeViewerToF0(viewer: TreeMemberDto): TenantF0Dto {
  const name = viewer.name || EMPTY_VALUE;
  return {
    name,
    initials: initialsOf(viewer.name ?? ''),
    email: viewer.email ?? '',
    referralCode: viewer.referralCode ?? EMPTY_VALUE,
    brokerClientId: viewer.externalUserId,
    since: viewer.linkedAt ?? ''
  };
}
