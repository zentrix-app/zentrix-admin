import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { memberKeys } from '@/features/members/api/queries';
import { noticeKeys } from '@/features/notices/api/queries';
import { platformFeeKeys } from '@/features/platform-fee/api/queries';
import { walletKeys } from '@/features/wallet/api/queries';
import type {
  AddBrokerWalletBody,
  CreateSettlementBody,
  SettlementPaymentBody
} from '@/lib/services/finance.types';
import { settlementService } from './service';
import type { DepositStatus, SettlementMode, SettlementStatus } from './types';

const PAGE_SIZE = 20;
const DEPOSIT_PAGE_SIZE = 10;
// The server books payments and makes settlements by itself
const CHAIN_REFRESH_MS = 30_000;

export const settlementKeys = {
  all: ['settlements'] as const,
  list: (tenantId: string | undefined, status: SettlementStatus | undefined, page: number) =>
    [...settlementKeys.all, 'list', tenantId, status, page] as const,
  receivables: () => [...settlementKeys.all, 'receivables'] as const,
  solvency: () => [...settlementKeys.all, 'solvency'] as const,
  automation: () => [...settlementKeys.all, 'automation'] as const,
  deposits: (tenantId: string | undefined, status: DepositStatus | undefined, page: number) =>
    [...settlementKeys.all, 'deposits', tenantId, status, page] as const
};

interface PageFilter<S> {
  tenantId?: string;
  status?: S;
  page: number;
  enabled: boolean;
}

export function useSettlements({ tenantId, status, page, enabled }: PageFilter<SettlementStatus>) {
  return useQuery({
    queryKey: settlementKeys.list(tenantId, status, page),
    queryFn: () =>
      settlementService.list({
        tenant_id: tenantId,
        status,
        page,
        page_size: PAGE_SIZE
      }),
    enabled,
    refetchInterval: CHAIN_REFRESH_MS,
    placeholderData: keepPreviousData
  });
}

export function useReceivables() {
  return useQuery({
    queryKey: settlementKeys.receivables(),
    queryFn: () => settlementService.receivables(),
    refetchInterval: CHAIN_REFRESH_MS
  });
}

export function useSolvency() {
  return useQuery({
    queryKey: settlementKeys.solvency(),
    queryFn: () => settlementService.solvency()
  });
}

export function useSettlementAutomation() {
  return useQuery({
    queryKey: settlementKeys.automation(),
    queryFn: () => settlementService.automation(),
    refetchInterval: CHAIN_REFRESH_MS
  });
}

export function useDeposits({ tenantId, status, page, enabled }: PageFilter<DepositStatus>) {
  return useQuery({
    queryKey: settlementKeys.deposits(tenantId, status, page),
    queryFn: () =>
      settlementService.deposits({
        tenant_id: tenantId,
        status,
        page,
        page_size: DEPOSIT_PAGE_SIZE
      }),
    enabled,
    refetchInterval: CHAIN_REFRESH_MS,
    placeholderData: keepPreviousData
  });
}

// Refreshes on failure too: a refusal usually means another admin was faster
function useSettlementMutation<V, R>(mutationFn: (vars: V) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => {
      // A release moves members' money from held to available
      void queryClient.invalidateQueries({ queryKey: walletKeys.accounts() });
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      // and the platform fee into the Zentrix wallet
      void queryClient.invalidateQueries({ queryKey: platformFeeKeys.all });
      void queryClient.invalidateQueries({ queryKey: noticeKeys.all });
      return queryClient.invalidateQueries({ queryKey: settlementKeys.all });
    }
  });
}

export const useCreateSettlement = () =>
  useSettlementMutation((body: CreateSettlementBody) => settlementService.create(body));

export const useRecordSettlementPayment = () =>
  useSettlementMutation(({ id, body }: { id: string; body: SettlementPaymentBody }) =>
    settlementService.recordPayment(id, body)
  );

export const useVoidSettlementPayment = () =>
  useSettlementMutation(({ id, paymentId }: { id: string; paymentId: string }) =>
    settlementService.voidPayment(id, paymentId)
  );

export const useReleaseSettlement = () =>
  useSettlementMutation(({ id, overrideReason }: { id: string; overrideReason?: string }) =>
    settlementService.release(id, overrideReason)
  );

export const useDeleteSettlement = () =>
  useSettlementMutation((id: string) => settlementService.remove(id));

export const useSetSettlementMode = () =>
  useSettlementMutation(({ tenantId, mode }: { tenantId: string; mode: SettlementMode }) =>
    settlementService.setMode(tenantId, mode)
  );

export const useAddBrokerWallet = () =>
  useSettlementMutation((body: AddBrokerWalletBody) => settlementService.addWallet(body));

export const useRemoveBrokerWallet = () =>
  useSettlementMutation((id: string) => settlementService.removeWallet(id));

export const useIgnoreDeposit = () =>
  useSettlementMutation(({ id, reason }: { id: string; reason: string }) =>
    settlementService.ignoreDeposit(id, reason)
  );

export const useRestoreDeposit = () =>
  useSettlementMutation((id: string) => settlementService.restoreDeposit(id));
