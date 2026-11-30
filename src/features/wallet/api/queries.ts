import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletService } from './service';
import { WalletTreeDto, WithdrawalRecordDto } from './types';

export const walletKeys = {
  all: ['wallet'] as const,
  withdrawals: () => [...walletKeys.all, 'withdrawals'] as const,
  trees: () => [...walletKeys.all, 'tree'] as const,
  tree: (tenantId: string, tenantUserId: string) =>
    [...walletKeys.trees(), tenantId, tenantUserId] as const
};

export function useWithdrawalsHistory() {
  return useQuery<WithdrawalRecordDto[]>({
    queryKey: walletKeys.withdrawals(),
    queryFn: () => walletService.getWithdrawals()
  });
}

export function useWalletTree(tenantId: string, tenantUserId?: string) {
  return useQuery<WalletTreeDto>({
    queryKey: walletKeys.tree(tenantId, tenantUserId ?? ''),
    queryFn: () => walletService.getTree(tenantId, tenantUserId ?? ''),
    enabled: !!tenantId && !!tenantUserId
  });
}

export function useConfirmWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (withdrawalId: string) => walletService.confirmWithdrawal(withdrawalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: walletKeys.withdrawals() });
    }
  });
}

export function useFailWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { withdrawalId: string; reason: string }) =>
      walletService.failWithdrawal(vars.withdrawalId, vars.reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: walletKeys.withdrawals() });
    }
  });
}
