import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { memberKeys } from '@/features/members/api/queries';
import { tenantKeys } from '@/features/tenants/api/queries';
import { walletService } from './service';
import { ConfirmWithdrawalInput } from './types';

export const walletKeys = {
  all: ['wallet'] as const,
  withdrawals: () => [...walletKeys.all, 'withdrawals'] as const,
  withdrawalSummary: (tenantId?: string) =>
    [...walletKeys.withdrawals(), 'summary', tenantId] as const,
  accounts: () => [...walletKeys.all, 'account'] as const
};

// A withdrawal moves its member's balances and the tenant's totals; only the withdrawal list is waited for
export function invalidateWithdrawalViews(queryClient: QueryClient) {
  for (const queryKey of [walletKeys.accounts(), memberKeys.all, tenantKeys.all]) {
    void queryClient.invalidateQueries({ queryKey });
  }
  return queryClient.invalidateQueries({ queryKey: walletKeys.withdrawals() });
}

// Refreshes on failure too: a 409 means the withdrawal was already handled
function useWithdrawalMutation<V, R>(mutationFn: (vars: V) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => invalidateWithdrawalViews(queryClient)
  });
}

export const useConfirmWithdrawal = () =>
  useWithdrawalMutation((vars: { withdrawalId: string } & ConfirmWithdrawalInput) =>
    walletService.confirmWithdrawal(vars.withdrawalId, vars)
  );

export const useFailWithdrawal = () =>
  useWithdrawalMutation(
    (vars: { withdrawalId: string; reason: string; overrideChainCheck?: boolean }) =>
      walletService.failWithdrawal(vars.withdrawalId, vars.reason, vars.overrideChainCheck)
  );

export const useApproveWithdrawal = () =>
  useWithdrawalMutation((withdrawalId: string) => walletService.approveWithdrawal(withdrawalId));

export const useRejectWithdrawal = () =>
  useWithdrawalMutation((vars: { withdrawalId: string; reason: string }) =>
    walletService.rejectWithdrawal(vars.withdrawalId, vars.reason)
  );
