import {
  keepPreviousData,
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';
import { memberKeys } from '@/features/members/api/queries';
import { NAV_COUNTS_KEY } from '@/features/navigation/use-nav-counts';
import { noticeKeys } from '@/features/notices/api/queries';
import { reconciliationKeys } from '@/features/reconciliation/api/queries';
import { settlementKeys } from '@/features/settlements/api/queries';
import { walletKeys } from '@/features/wallet/api/queries';
import { ingestService } from './service';
import type { IngestFailureDto, IngestFilters } from './types';

const PAGE_SIZE = 50;

export const ingestKeys = {
  all: ['ingest-failures'] as const,
  list: (filters: IngestFilters, tenantId: string | undefined, page: number) =>
    [...ingestKeys.all, filters, tenantId, page] as const
};

export function useIngestFailures(
  filters: IngestFilters,
  tenantId: string | undefined,
  page: number,
  enabled: boolean
) {
  return useQuery({
    queryKey: ingestKeys.list(filters, tenantId, page),
    queryFn: () => ingestService.list(filters, tenantId, page, PAGE_SIZE),
    enabled,
    placeholderData: keepPreviousData
  });
}

// Broker lines were accepted or refused: that moves the refused lines, what the broker owes, the day's comparison and members' commission.
// Only the refused lines are waited for, the rest reloads behind the answer
export function invalidateBrokerLines(queryClient: QueryClient) {
  for (const queryKey of [
    NAV_COUNTS_KEY,
    noticeKeys.all,
    reconciliationKeys.all,
    settlementKeys.all,
    memberKeys.all,
    walletKeys.accounts()
  ]) {
    void queryClient.invalidateQueries({ queryKey });
  }
  return queryClient.invalidateQueries({ queryKey: ingestKeys.all });
}

// Refreshes on failure too: a refused retry still counts as an attempt
function useIngestMutation<V>(mutationFn: (vars: V) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => invalidateBrokerLines(queryClient)
  });
}

export const useRetryIngest = () =>
  useIngestMutation((failure: Pick<IngestFailureDto, 'id' | 'source'>) =>
    ingestService.retry(failure)
  );

export const useIgnoreIngest = () =>
  useIngestMutation(({ id, reason }: { id: string; reason: string }) =>
    ingestService.ignore(id, reason)
  );
