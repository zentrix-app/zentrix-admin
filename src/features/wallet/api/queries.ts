import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletService } from './service';
import { WithdrawalRecordDto } from './types';

export const walletKeys = {
  all: ['wallet'] as const,
  withdrawals: () => [...walletKeys.all, 'withdrawals'] as const
};

export function useWithdrawalsHistory() {
  return useQuery<WithdrawalRecordDto[]>({
    queryKey: walletKeys.withdrawals(),
    queryFn: () => walletService.getWithdrawals()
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
