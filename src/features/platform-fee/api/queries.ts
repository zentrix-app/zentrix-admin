import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { RecordTransferBody, SetPlatformFeeBody } from '@/lib/services/platform-fee.service';
import { platformFeeService } from './service';
import type { PlatformLedgerType } from './types';

const LEDGER_PAGE_SIZE = 20;
const TRANSFER_PAGE_SIZE = 10;
// Realtime settlements pay fees in by themselves
const WALLET_REFRESH_MS = 30_000;

export const platformFeeKeys = {
  all: ['platform-fee'] as const,
  rates: (tenantId: string) => [...platformFeeKeys.all, 'rates', tenantId] as const,
  wallet: () => [...platformFeeKeys.all, 'wallet'] as const,
  ledger: (tenantId: string | undefined, type: PlatformLedgerType | undefined, page: number) =>
    [...platformFeeKeys.all, 'ledger', tenantId, type, page] as const,
  transfers: (page: number) => [...platformFeeKeys.all, 'transfers', page] as const
};

export function useFeeRates(tenantId: string) {
  return useQuery({
    queryKey: platformFeeKeys.rates(tenantId),
    queryFn: () => platformFeeService.rates(tenantId)
  });
}

export function usePlatformWallet() {
  return useQuery({
    queryKey: platformFeeKeys.wallet(),
    queryFn: () => platformFeeService.wallet(),
    refetchInterval: WALLET_REFRESH_MS
  });
}

interface LedgerFilter {
  tenantId?: string;
  type?: PlatformLedgerType;
  page: number;
  enabled: boolean;
}

export function usePlatformLedger({ tenantId, type, page, enabled }: LedgerFilter) {
  return useQuery({
    queryKey: platformFeeKeys.ledger(tenantId, type, page),
    queryFn: () =>
      platformFeeService.ledger({ tenant_id: tenantId, type, page, limit: LEDGER_PAGE_SIZE }),
    enabled,
    refetchInterval: WALLET_REFRESH_MS,
    placeholderData: keepPreviousData
  });
}

export function usePlatformTransfers(page: number) {
  return useQuery({
    queryKey: platformFeeKeys.transfers(page),
    queryFn: () => platformFeeService.transfers(page, TRANSFER_PAGE_SIZE),
    placeholderData: keepPreviousData
  });
}

// Refreshes on failure too: a refusal usually means another admin was faster
function usePlatformFeeMutation<V, R>(mutationFn: (vars: V) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: platformFeeKeys.all })
  });
}

export const useSetFeeRate = () =>
  usePlatformFeeMutation(({ tenantId, body }: { tenantId: string; body: SetPlatformFeeBody }) =>
    platformFeeService.setRate(tenantId, body)
  );

export const useRemoveFeeRate = () =>
  usePlatformFeeMutation(({ tenantId, symbol }: { tenantId: string; symbol: string }) =>
    platformFeeService.removeRate(tenantId, symbol)
  );

export const useRecordTransfer = () =>
  usePlatformFeeMutation((body: RecordTransferBody) => platformFeeService.recordTransfer(body));

export const useVoidTransfer = () =>
  usePlatformFeeMutation(({ id, reason }: { id: string; reason: string }) =>
    platformFeeService.voidTransfer(id, reason)
  );
