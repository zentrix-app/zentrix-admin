import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletKeys } from './queries';
import { walletService } from './service';
import type { AdjustBalanceInput, WalletRef } from './types';

export const LEDGER_PAGE_SIZE = 20;

const accountKey = ({ tenantId, tenantUserId }: WalletRef) =>
  [...walletKeys.accounts(), tenantId, tenantUserId] as const;

// Read fresh each time it is opened: the figures decide freezes and adjustments
export function useWalletAccount(ref: WalletRef) {
  return useQuery({
    queryKey: accountKey(ref),
    queryFn: () => walletService.getAccount(ref),
    staleTime: 0
  });
}

export function useWalletLedger(ref: WalletRef, page: number) {
  return useQuery({
    queryKey: [...accountKey(ref), 'ledger', page] as const,
    queryFn: () => walletService.getLedger(ref, page, LEDGER_PAGE_SIZE),
    placeholderData: keepPreviousData,
    staleTime: 0
  });
}

// Refreshes the wallet on failure too: another admin may have changed it
function useAccountMutation<T>(mutationFn: (vars: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: walletKeys.accounts() })
  });
}

interface FreezeVars {
  ref: WalletRef;
  freeze: boolean;
  reason: string;
}

export function useFreezeWallet() {
  return useAccountMutation(({ ref, freeze, reason }: FreezeVars) =>
    freeze ? walletService.freezeAccount(ref, reason) : walletService.unfreezeAccount(ref, reason)
  );
}

export function useAdjustBalance() {
  return useAccountMutation((input: AdjustBalanceInput) => walletService.adjustBalance(input));
}
