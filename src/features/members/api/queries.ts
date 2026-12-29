import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tenantKeys } from '@/features/tenants/api/queries';
import { walletService } from '@/features/wallet/api/service';
import type { WalletRef } from '@/features/wallet/api/types';
import { memberService } from './service';

export const memberKeys = {
  all: ['members'] as const,
  list: () => [...memberKeys.all, 'list'] as const,
  unownedMt: () => [...memberKeys.all, 'unowned-mt'] as const
};

export function useMembers() {
  return useQuery({ queryKey: memberKeys.list(), queryFn: () => memberService.list() });
}

interface MemberStatusVars {
  ref: WalletRef;
  suspend: boolean;
  reason: string;
}

// Refreshes on failure too: another admin may have changed the same member
export function useSetMemberStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ref, suspend, reason }: MemberStatusVars) =>
      suspend
        ? walletService.suspendMember(ref, reason)
        : walletService.activateMember(ref, reason),
    // Not awaited: the dialog closes on the answer, not after the whole member list reloads
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: tenantKeys.all });
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
    }
  });
}

export function useUnownedMtAccounts() {
  return useQuery({
    queryKey: memberKeys.unownedMt(),
    queryFn: () => memberService.unownedMtAccounts()
  });
}
