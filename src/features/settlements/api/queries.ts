import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { memberKeys } from '@/features/members/api/queries';
import { noticeKeys } from '@/features/notices/api/queries';
import { walletKeys } from '@/features/wallet/api/queries';
import type { CreateSettlementBody, SettlementPaymentBody } from '@/lib/services/finance.types';
import { settlementService } from './service';
import type { SettlementStatus } from './types';

const PAGE_SIZE = 20;

export const settlementKeys = {
  all: ['settlements'] as const,
  list: (tenantId: string | undefined, status: SettlementStatus | undefined, page: number) =>
    [...settlementKeys.all, 'list', tenantId, status, page] as const,
  receivables: () => [...settlementKeys.all, 'receivables'] as const,
  solvency: () => [...settlementKeys.all, 'solvency'] as const
};

interface SettlementFilter {
  tenantId?: string;
  status?: SettlementStatus;
  page: number;
  enabled: boolean;
}

export function useSettlements({ tenantId, status, page, enabled }: SettlementFilter) {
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
    placeholderData: keepPreviousData
  });
}

export function useReceivables() {
  return useQuery({
    queryKey: settlementKeys.receivables(),
    queryFn: () => settlementService.receivables()
  });
}

export function useSolvency() {
  return useQuery({
    queryKey: settlementKeys.solvency(),
    queryFn: () => settlementService.solvency()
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
  useSettlementMutation((id: string) => settlementService.release(id));

export const useDeleteSettlement = () =>
  useSettlementMutation((id: string) => settlementService.remove(id));
