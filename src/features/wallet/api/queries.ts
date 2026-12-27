import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tenantKeys } from '@/features/tenants/api/queries';
import { walletService } from './service';
import { ConfirmWithdrawalInput, WalletTreeDto } from './types';

export const walletKeys = {
  all: ['wallet'] as const,
  withdrawals: () => [...walletKeys.all, 'withdrawals'] as const,
  withdrawalSummary: (tenantId?: string) =>
    [...walletKeys.withdrawals(), 'summary', tenantId] as const,
  accounts: () => [...walletKeys.all, 'account'] as const,
  trees: () => [...walletKeys.all, 'tree'] as const,
  tree: (tenantId: string, tenantUserId: string) =>
    [...walletKeys.trees(), tenantId, tenantUserId] as const
};

export function useWalletTree(tenantId: string, tenantUserId?: string) {
  return useQuery<WalletTreeDto>({
    queryKey: walletKeys.tree(tenantId, tenantUserId ?? ''),
    queryFn: () => walletService.getTree(tenantId, tenantUserId ?? ''),
    enabled: !!tenantId && !!tenantUserId
  });
}

// All four refresh on failure too: a 409 means the withdrawal was already handled
export function useConfirmWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { withdrawalId: string } & ConfirmWithdrawalInput) =>
      walletService.confirmWithdrawal(vars.withdrawalId, vars),
    onSettled: () => queryClient.invalidateQueries({ queryKey: walletKeys.withdrawals() })
  });
}

export function useFailWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { withdrawalId: string; reason: string; overrideChainCheck?: boolean }) =>
      walletService.failWithdrawal(vars.withdrawalId, vars.reason, vars.overrideChainCheck),
    onSettled: () => queryClient.invalidateQueries({ queryKey: walletKeys.withdrawals() })
  });
}

export function useApproveWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (withdrawalId: string) => walletService.approveWithdrawal(withdrawalId),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: tenantKeys.all });
      return queryClient.invalidateQueries({ queryKey: walletKeys.withdrawals() });
    }
  });
}

export function useRejectWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { withdrawalId: string; reason: string }) =>
      walletService.rejectWithdrawal(vars.withdrawalId, vars.reason),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: walletKeys.accounts() });
      void queryClient.invalidateQueries({ queryKey: tenantKeys.all });
      return queryClient.invalidateQueries({ queryKey: walletKeys.withdrawals() });
    }
  });
}
