import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { invalidateBrokerLines } from '@/features/ingest/api/queries';
import { CURRENT_ADMIN_KEY } from '@/features/team/hooks/use-current-admin';
import { tenantKeys } from '@/features/tenants/api/queries';
import { financeBrokerApi } from '@/lib/services/finance.service';
import { statementService } from './service';
import type { PullStatementPayload, UploadReportPayload } from '../types';

export const statementKeys = {
  all: ['statements'] as const,
  list: () => [...statementKeys.all, 'list'] as const,
  schedule: () => [...statementKeys.all, 'schedule'] as const
};

// A new statement changes the statement list, every tenant's last statement and whatever its lines touch
export function invalidateStatementViews(queryClient: QueryClient) {
  return Promise.all([
    invalidateBrokerLines(queryClient),
    queryClient.invalidateQueries({ queryKey: statementKeys.all }),
    queryClient.invalidateQueries({ queryKey: tenantKeys.all })
  ]);
}

export function useStatements() {
  return useQuery({ queryKey: statementKeys.list(), queryFn: () => statementService.list() });
}

export function useStatementSchedule() {
  return useQuery({
    queryKey: statementKeys.schedule(),
    queryFn: () => financeBrokerApi.statementSchedule()
  });
}

export function useUploadStatement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UploadReportPayload) => statementService.uploadReport(payload),
    onSuccess: () => invalidateStatementViews(queryClient),
    // A refusal can mean this admin was just demoted
    onError: () => queryClient.invalidateQueries({ queryKey: CURRENT_ADMIN_KEY })
  });
}

export function usePullStatement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PullStatementPayload) => statementService.pullStatement(payload),
    onSuccess: () => invalidateStatementViews(queryClient)
  });
}
