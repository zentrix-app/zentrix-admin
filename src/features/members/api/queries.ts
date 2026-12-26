import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tenantKeys } from '@/features/tenants/api/queries';
import { walletKeys } from '@/features/wallet/api/queries';
import { walletService } from '@/features/wallet/api/service';
import type {
  CreateF0Input,
  MoveBranchInput,
  ReplaceF0Input,
  WalletRef
} from '@/features/wallet/api/types';
import { memberService } from './service';

export const memberKeys = {
  all: ['members'] as const,
  list: () => [...memberKeys.all, 'list'] as const,
  f1s: (tenantId: string) => [...memberKeys.all, 'f1', tenantId] as const,
  unownedMt: () => [...memberKeys.all, 'unowned-mt'] as const
};

export function useMembers() {
  return useQuery({ queryKey: memberKeys.list(), queryFn: () => memberService.list() });
}

// F1s of one tenant, read fresh each time a branch is about to move
export function useTenantF1s(tenantId: string) {
  return useQuery({
    queryKey: memberKeys.f1s(tenantId),
    queryFn: () => memberService.f1s(tenantId),
    enabled: !!tenantId,
    staleTime: 0
  });
}

// Refreshes on failure too: another admin may have changed the same member
function useMemberMutation<TVars, TResult>(mutationFn: (vars: TVars) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    // Not awaited: the dialog closes on the answer, not after the whole member list reloads
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: walletKeys.trees() });
      void queryClient.invalidateQueries({ queryKey: tenantKeys.all });
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
    }
  });
}

interface MemberStatusVars {
  ref: WalletRef;
  suspend: boolean;
  reason: string;
}

export const useSetMemberStatus = () =>
  useMemberMutation(({ ref, suspend, reason }: MemberStatusVars) =>
    suspend ? walletService.suspendMember(ref, reason) : walletService.activateMember(ref, reason)
  );

export const useMoveBranch = () =>
  useMemberMutation((input: MoveBranchInput) => walletService.moveBranch(input));

export const useCreateF0 = () =>
  useMemberMutation((input: CreateF0Input) => walletService.createF0(input));

export const useReplaceF0 = () =>
  useMemberMutation((input: ReplaceF0Input) => walletService.replaceF0(input));

export function useUnownedMtAccounts() {
  return useQuery({
    queryKey: memberKeys.unownedMt(),
    queryFn: () => memberService.unownedMtAccounts()
  });
}
